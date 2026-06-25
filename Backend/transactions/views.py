import csv
import uuid

from django.db import transaction
from django.db.models import Q
from django.http import HttpResponse
from django.utils.dateparse import parse_date
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from accounts.models import BankAccount
from .models import Transaction
from .serializers import (
    DepositSerializer,
    TransactionReceiptSerializer,
    TransactionSerializer,
    TransferSerializer,
)
from notifications.utils import create_notification


def user_transactions(user):
    return Transaction.objects.filter(
        Q(sender_account__user=user) |
        Q(receiver_account__user=user)
    ).distinct()


def filter_transactions(queryset, params):
    transaction_type = params.get('type', '').upper()
    status_value = params.get('status', '').upper()
    search = params.get('search', '').strip()
    start_date = parse_date(params.get('start_date', ''))
    end_date = parse_date(params.get('end_date', ''))

    if transaction_type in dict(Transaction.TRANSACTION_TYPES):
        queryset = queryset.filter(transaction_type=transaction_type)

    if status_value in dict(Transaction.STATUS_CHOICES):
        queryset = queryset.filter(status=status_value)

    if search:
        queryset = queryset.filter(
            Q(reference__icontains=search) |
            Q(description__icontains=search) |
            Q(sender_account__account_number__icontains=search) |
            Q(receiver_account__account_number__icontains=search)
        )

    if start_date:
        queryset = queryset.filter(timestamp__date__gte=start_date)

    if end_date:
        queryset = queryset.filter(timestamp__date__lte=end_date)

    return queryset


class TransferView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = TransferSerializer(
            data=request.data,
            context={'request': request},
        )

        if serializer.is_valid():

            sender_number = serializer.validated_data['sender_account']
            receiver_number = serializer.validated_data['receiver_account']
            amount = serializer.validated_data['amount']
            description = serializer.validated_data.get('description', '')

            try:
                with transaction.atomic():
                    sender = BankAccount.objects.select_for_update().get(
                        account_number=sender_number,
                        user=request.user
                    )

                    receiver = BankAccount.objects.select_for_update().get(
                        account_number=receiver_number
                    )

                    if sender.balance < amount:
                        return Response({
                            'error': 'Insufficient balance'
                        }, status=400)

                    sender.balance -= amount
                    receiver.balance += amount

                    sender.save(update_fields=['balance'])
                    receiver.save(update_fields=['balance'])

                    trx = Transaction.objects.create(
                        sender_account=sender,
                        receiver_account=receiver,
                        transaction_type='TRANSFER',
                        amount=amount,
                        status='SUCCESS',
                        reference=str(uuid.uuid4()),
                        description=description,
                    )

                    create_notification(
                        user=sender.user,
                        notification_type='TRANSFER_SUCCESS',
                        title='Transfer Sent',
                        message=f'You successfully transferred ${amount} to account {receiver_number}',
                        transaction_id=trx.id
                    )

                    create_notification(
                        user=receiver.user,
                        notification_type='TRANSFER_RECEIVED',
                        title='Transfer Received',
                        message=f'You received ${amount} from {sender.user.username}',
                        transaction_id=trx.id
                    )

            except BankAccount.DoesNotExist:
                return Response({
                    'error': 'Invalid account number'
                }, status=400)

            return Response({
                'message': 'Transfer successful',
                'reference': trx.reference,
                'transaction_id': trx.id,
            })

        return Response(serializer.errors, status=400)


class DepositView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = DepositSerializer(data=request.data)

        if serializer.is_valid():

            account_number = serializer.validated_data['account_number']
            amount = serializer.validated_data['amount']

            try:
                with transaction.atomic():
                    account = BankAccount.objects.select_for_update().get(
                        account_number=account_number,
                        user=request.user
                    )

                    account.balance += amount
                    account.save()

                    trx = Transaction.objects.create(
                        receiver_account=account,
                        transaction_type='DEPOSIT',
                        amount=amount,
                        status='SUCCESS',
                        reference=str(uuid.uuid4())
                    )

                    create_notification(
                        user=request.user,
                        notification_type='DEPOSIT_SUCCESS',
                        title='Deposit Successful',
                        message=f'Your deposit of ${amount} was added to account {account_number}',
                        transaction_id=trx.id
                    )

            except BankAccount.DoesNotExist:
                return Response({
                    'error': 'Invalid account number'
                }, status=400)

            return Response({
                'message': 'Deposit successful',
                'reference': trx.reference,
                'balance': account.balance,
            })

        return Response(serializer.errors, status=400)


class WithdrawView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Reuse DepositSerializer for payload validation (account_number, amount)
        serializer = DepositSerializer(data=request.data)

        if serializer.is_valid():
            account_number = serializer.validated_data['account_number']
            amount = serializer.validated_data['amount']

            try:
                with transaction.atomic():
                    account = BankAccount.objects.select_for_update().get(
                        account_number=account_number,
                        user=request.user
                    )

                    if account.balance < amount:
                        return Response({'error': 'Insufficient balance'}, status=400)

                    account.balance -= amount
                    account.save()

                    trx = Transaction.objects.create(
                        sender_account=account,
                        transaction_type='WITHDRAW',
                        amount=amount,
                        status='SUCCESS',
                        reference=str(uuid.uuid4())
                    )

                    create_notification(
                        user=request.user,
                        notification_type='WITHDRAWAL_SUCCESS',
                        title='Withdrawal Successful',
                        message=f'You successfully withdrew ${amount} from account {account_number}',
                        transaction_id=trx.id
                    )

            except BankAccount.DoesNotExist:
                return Response({'error': 'Invalid account number'}, status=400)

            return Response({
                'message': 'Withdrawal successful',
                'reference': trx.reference,
                'balance': account.balance,
            })

        return Response(serializer.errors, status=400)


class TransactionHistoryView(generics.ListAPIView):

    serializer_class = TransactionSerializer

    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        transactions = user_transactions(self.request.user)
        return filter_transactions(
            transactions,
            self.request.query_params,
        ).order_by('-timestamp')


class TransactionReceiptView(generics.RetrieveAPIView):
    serializer_class = TransactionReceiptSerializer
    permission_classes = [IsAuthenticated]
    lookup_url_kwarg = 'transaction_id'

    def get_queryset(self):
        return user_transactions(self.request.user)


class TransactionStatementView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        transactions = filter_transactions(
            user_transactions(request.user),
            request.query_params,
        ).select_related(
            'sender_account',
            'receiver_account',
        ).order_by('-timestamp')

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = (
            'attachment; filename="credixa-statement.csv"'
        )

        writer = csv.writer(response)
        writer.writerow([
            'Date',
            'Type',
            'Description',
            'Sender Account',
            'Receiver Account',
            'Amount',
            'Status',
            'Reference',
        ])

        for item in transactions:
            writer.writerow([
                item.timestamp.isoformat(),
                item.transaction_type,
                item.description,
                item.sender_account.account_number
                if item.sender_account else '',
                item.receiver_account.account_number
                if item.receiver_account else '',
                item.amount,
                item.status,
                item.reference,
            ])

        return response
