from decimal import Decimal

from django.conf import settings
from rest_framework import serializers


class TransferSerializer(serializers.Serializer):
    sender_account = serializers.CharField()
    receiver_account = serializers.CharField()
    amount = serializers.DecimalField(max_digits=15, decimal_places=2)
    description = serializers.CharField(
        max_length=200,
        required=False,
        allow_blank=True,
        trim_whitespace=True,
    )
    confirmation_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    def validate(self, attrs):
        if attrs['sender_account'] == attrs['receiver_account']:
            raise serializers.ValidationError(
                "Sender and receiver accounts must be different."
            )

        request = self.context.get('request')

        if not request or not request.user.check_password(
            attrs['confirmation_password']
        ):
            raise serializers.ValidationError({
                'confirmation_password': 'Your password is incorrect.'
            })

        return attrs

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Amount must be greater than zero.")

        limit = Decimal(settings.MAX_TRANSFER_AMOUNT)
        if value > limit:
            raise serializers.ValidationError(
                f"Transfers cannot exceed ${limit:,.2f}."
            )

        return value


class DepositSerializer(serializers.Serializer):
    account_number = serializers.CharField()
    amount = serializers.DecimalField(max_digits=15, decimal_places=2)

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Amount must be greater than zero.")
        return value

from .models import Transaction


class TransactionSerializer(serializers.ModelSerializer):

    sender_account = serializers.SerializerMethodField()
    receiver_account = serializers.SerializerMethodField()

    def get_sender_account(self, obj):
        return obj.sender_account.account_number if obj.sender_account else None

    def get_receiver_account(self, obj):
        return obj.receiver_account.account_number if obj.receiver_account else None

    class Meta:
        model = Transaction

        fields = [
            'id',
            'sender_account',
            'receiver_account',
            'transaction_type',
            'amount',
            'status',
            'reference',
            'description',
            'timestamp'
        ]


class TransactionReceiptSerializer(TransactionSerializer):
    sender_name = serializers.SerializerMethodField()
    receiver_name = serializers.SerializerMethodField()

    def get_sender_name(self, obj):
        return obj.sender_account.user.username if obj.sender_account else None

    def get_receiver_name(self, obj):
        return obj.receiver_account.user.username if obj.receiver_account else None

    class Meta(TransactionSerializer.Meta):
        fields = TransactionSerializer.Meta.fields + [
            'sender_name',
            'receiver_name',
        ]
