from decimal import Decimal

from django.test import TestCase
from django.test import override_settings
from rest_framework.test import APIClient

from accounts.models import BankAccount
from .models import Transaction
from users.models import User


class TransferTests(TestCase):
    password = 'StrongPassword123!'

    def setUp(self):
        self.client = APIClient()
        self.sender_user = User.objects.create_user(
            username='sender',
            email='sender@example.com',
            phone='+2348222222222',
            password=self.password,
        )
        self.receiver_user = User.objects.create_user(
            username='receiver',
            email='receiver@example.com',
            phone='+2348333333333',
            password=self.password,
        )
        self.sender = BankAccount.objects.create(
            user=self.sender_user,
            account_number='1000000001',
            balance=Decimal('1000.00'),
        )
        self.receiver = BankAccount.objects.create(
            user=self.receiver_user,
            account_number='1000000002',
            balance=Decimal('100.00'),
        )
        self.client.force_authenticate(user=self.sender_user)

    def test_transfer_updates_both_balances(self):
        response = self.client.post('/api/transactions/transfer/', {
            'sender_account': self.sender.account_number,
            'receiver_account': self.receiver.account_number,
            'amount': '250.00',
            'description': 'Monthly rent',
            'confirmation_password': self.password,
        })

        self.assertEqual(response.status_code, 200)
        self.sender.refresh_from_db()
        self.receiver.refresh_from_db()
        self.assertEqual(self.sender.balance, Decimal('750.00'))
        self.assertEqual(self.receiver.balance, Decimal('350.00'))
        self.assertEqual(
            Transaction.objects.get(id=response.data['transaction_id']).description,
            'Monthly rent',
        )

    def test_transfer_rejects_same_sender_and_receiver(self):
        response = self.client.post('/api/transactions/transfer/', {
            'sender_account': self.sender.account_number,
            'receiver_account': self.sender.account_number,
            'amount': '250.00',
            'confirmation_password': self.password,
        })

        self.assertEqual(response.status_code, 400)
        self.sender.refresh_from_db()
        self.assertEqual(self.sender.balance, Decimal('1000.00'))

    def test_transfer_rejects_incorrect_confirmation_password(self):
        response = self.client.post('/api/transactions/transfer/', {
            'sender_account': self.sender.account_number,
            'receiver_account': self.receiver.account_number,
            'amount': '250.00',
            'confirmation_password': 'wrong-password',
        })

        self.assertEqual(response.status_code, 400)
        self.sender.refresh_from_db()
        self.receiver.refresh_from_db()
        self.assertEqual(self.sender.balance, Decimal('1000.00'))
        self.assertEqual(self.receiver.balance, Decimal('100.00'))

    def test_transfer_rejects_account_not_owned_by_user(self):
        self.client.force_authenticate(user=self.receiver_user)

        response = self.client.post('/api/transactions/transfer/', {
            'sender_account': self.sender.account_number,
            'receiver_account': self.receiver.account_number,
            'amount': '250.00',
            'confirmation_password': self.password,
        })

        self.assertEqual(response.status_code, 400)
        self.sender.refresh_from_db()
        self.assertEqual(self.sender.balance, Decimal('1000.00'))

    def test_transfer_requires_authentication(self):
        self.client.force_authenticate(user=None)

        response = self.client.post('/api/transactions/transfer/', {
            'sender_account': self.sender.account_number,
            'receiver_account': self.receiver.account_number,
            'amount': '250.00',
            'confirmation_password': self.password,
        })

        self.assertEqual(response.status_code, 401)

    @override_settings(MAX_TRANSFER_AMOUNT='200.00')
    def test_transfer_rejects_amount_above_configured_limit(self):
        response = self.client.post('/api/transactions/transfer/', {
            'sender_account': self.sender.account_number,
            'receiver_account': self.receiver.account_number,
            'amount': '250.00',
            'confirmation_password': self.password,
        })

        self.assertEqual(response.status_code, 400)
        self.assertIn('amount', response.data)
        self.sender.refresh_from_db()
        self.assertEqual(self.sender.balance, Decimal('1000.00'))


class TransactionReceiptTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.sender_user = User.objects.create_user(
            username='receipt_sender',
            email='receipt-sender@example.com',
            phone='+2348444444444',
            password='StrongPassword123!',
        )
        self.receiver_user = User.objects.create_user(
            username='receipt_receiver',
            email='receipt-receiver@example.com',
            phone='+2348555555555',
            password='StrongPassword123!',
        )
        self.outsider = User.objects.create_user(
            username='receipt_outsider',
            email='receipt-outsider@example.com',
            phone='+2348666666666',
            password='StrongPassword123!',
        )
        sender = BankAccount.objects.create(
            user=self.sender_user,
            account_number='2000000001',
            balance=Decimal('500.00'),
        )
        receiver = BankAccount.objects.create(
            user=self.receiver_user,
            account_number='2000000002',
            balance=Decimal('100.00'),
        )
        self.transaction = Transaction.objects.create(
            sender_account=sender,
            receiver_account=receiver,
            transaction_type='TRANSFER',
            amount=Decimal('50.00'),
            status='SUCCESS',
            reference='receipt-reference',
        )

    def test_participant_can_view_receipt(self):
        self.client.force_authenticate(user=self.sender_user)

        response = self.client.get(
            f'/api/transactions/{self.transaction.id}/receipt/'
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['reference'], 'receipt-reference')
        self.assertEqual(response.data['sender_name'], 'receipt_sender')

    def test_outsider_cannot_view_receipt(self):
        self.client.force_authenticate(user=self.outsider)

        response = self.client.get(
            f'/api/transactions/{self.transaction.id}/receipt/'
        )

        self.assertEqual(response.status_code, 404)


class TransactionHistoryAndStatementTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='statement_user',
            email='statement@example.com',
            phone='+2348888888888',
            password='StrongPassword123!',
        )
        self.other_user = User.objects.create_user(
            username='statement_other',
            email='statement-other@example.com',
            phone='+2348999999999',
            password='StrongPassword123!',
        )
        self.account = BankAccount.objects.create(
            user=self.user,
            account_number='3000000001',
            balance=Decimal('1000.00'),
        )
        self.other_account = BankAccount.objects.create(
            user=self.other_user,
            account_number='3000000002',
            balance=Decimal('1000.00'),
        )
        self.rent = Transaction.objects.create(
            sender_account=self.account,
            receiver_account=self.other_account,
            transaction_type='TRANSFER',
            amount=Decimal('300.00'),
            status='SUCCESS',
            reference='rent-reference',
            description='Apartment rent',
        )
        Transaction.objects.create(
            receiver_account=self.account,
            transaction_type='DEPOSIT',
            amount=Decimal('500.00'),
            status='SUCCESS',
            reference='salary-reference',
            description='Salary',
        )
        outsider_account = BankAccount.objects.create(
            user=User.objects.create_user(
                username='outsider_statement',
                email='outsider-statement@example.com',
                phone='+2348000000001',
                password='StrongPassword123!',
            ),
            account_number='3000000003',
        )
        Transaction.objects.create(
            sender_account=self.other_account,
            receiver_account=outsider_account,
            transaction_type='TRANSFER',
            amount=Decimal('25.00'),
            status='SUCCESS',
            reference='private-reference',
            description='Private transaction',
        )
        self.client.force_authenticate(user=self.user)

    def test_history_filters_by_type_and_search(self):
        response = self.client.get(
            '/api/transactions/history/',
            {'type': 'TRANSFER', 'search': 'rent'},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(
            response.data['results'][0]['reference'],
            'rent-reference',
        )

    def test_statement_contains_user_transactions_only(self):
        response = self.client.get('/api/transactions/statement/')
        content = response.content.decode('utf-8')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'text/csv')
        self.assertIn('rent-reference', content)
        self.assertIn('salary-reference', content)
        self.assertNotIn('private-reference', content)

    def test_statement_requires_authentication(self):
        self.client.force_authenticate(user=None)

        response = self.client.get('/api/transactions/statement/')

        self.assertEqual(response.status_code, 401)
