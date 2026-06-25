from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import BankAccount
from notifications.models import Notification
from .models import User


class RegistrationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.payload = {
            'username': 'new_user',
            'email': 'New.User@Example.com',
            'phone': '+2348000000000',
            'password': 'StrongPassword123!',
        }

    def test_registration_creates_user_and_bank_account(self):
        response = self.client.post('/api/users/register/', self.payload)

        self.assertEqual(response.status_code, 201)
        user = User.objects.get(username='new_user')
        self.assertEqual(user.email, 'new.user@example.com')
        self.assertTrue(BankAccount.objects.filter(user=user).exists())

    def test_registration_rejects_email_case_insensitively(self):
        User.objects.create_user(
            username='existing_user',
            email='existing@example.com',
            phone='+2348111111111',
            password='StrongPassword123!',
        )
        self.payload['email'] = 'EXISTING@example.com'

        response = self.client.post('/api/users/register/', self.payload)

        self.assertEqual(response.status_code, 400)
        self.assertIn('email', response.data)


class AuthenticationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.password = 'StrongPassword123!'
        self.user = User.objects.create_user(
            username='login_user',
            email='login@example.com',
            phone='+2348777777777',
            password=self.password,
        )

    def test_login_returns_access_and_refresh_tokens(self):
        response = self.client.post('/api/users/login/', {
            'username': self.user.email.upper(),
            'password': self.password,
        })

        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertTrue(
            Notification.objects.filter(
                user=self.user,
                title='New login detected',
            ).exists()
        )

    def test_refresh_token_returns_new_access_token(self):
        login_response = self.client.post('/api/users/login/', {
            'username': self.user.username,
            'password': self.password,
        })

        response = self.client.post('/api/users/token/refresh/', {
            'refresh': login_response.data['refresh'],
        })

        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.data)

    def test_profile_requires_authentication(self):
        response = self.client.get('/api/users/profile/')

        self.assertEqual(response.status_code, 401)


class AccountSettingsTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.password = 'StrongPassword123!'
        self.user = User.objects.create_user(
            username='settings_user',
            email='settings@example.com',
            phone='+2348123456700',
            password=self.password,
        )
        self.client.force_authenticate(user=self.user)

    def test_profile_returns_and_updates_all_editable_fields(self):
        response = self.client.patch('/api/users/profile/', {
            'first_name': 'Brandon',
            'last_name': 'Ngene',
            'address': 'Lagos, Nigeria',
            'email': 'Updated@Example.com',
        })

        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, 'Brandon')
        self.assertEqual(self.user.address, 'Lagos, Nigeria')
        self.assertEqual(self.user.email, 'updated@example.com')
        self.assertTrue(
            Notification.objects.filter(
                user=self.user,
                title='Profile updated',
            ).exists()
        )

    def test_profile_rejects_duplicate_email_case_insensitively(self):
        User.objects.create_user(
            username='another_settings_user',
            email='existing-settings@example.com',
            phone='+2348123456701',
            password=self.password,
        )

        response = self.client.patch('/api/users/profile/', {
            'email': 'EXISTING-SETTINGS@example.com',
        })

        self.assertEqual(response.status_code, 400)
        self.assertIn('email', response.data)

    def test_password_change_requires_current_password(self):
        response = self.client.post('/api/users/change-password/', {
            'current_password': 'wrong-password',
            'new_password': 'NewStrongPassword456!',
            'confirm_password': 'NewStrongPassword456!',
        })

        self.assertEqual(response.status_code, 400)
        self.assertIn('current_password', response.data)

    def test_password_change_rejects_mismatched_confirmation(self):
        response = self.client.post('/api/users/change-password/', {
            'current_password': self.password,
            'new_password': 'NewStrongPassword456!',
            'confirm_password': 'DifferentPassword789!',
        })

        self.assertEqual(response.status_code, 400)
        self.assertIn('confirm_password', response.data)

    def test_password_change_updates_password_and_notifies_user(self):
        login_response = self.client.post('/api/users/login/', {
            'username': self.user.username,
            'password': self.password,
        })
        old_access = login_response.data['access']
        old_refresh = login_response.data['refresh']

        response = self.client.post('/api/users/change-password/', {
            'current_password': self.password,
            'new_password': 'NewStrongPassword456!',
            'confirm_password': 'NewStrongPassword456!',
        })

        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(
            self.user.check_password('NewStrongPassword456!')
        )
        self.assertTrue(
            Notification.objects.filter(
                user=self.user,
                title='Password changed',
            ).exists()
        )

        old_token_client = APIClient()
        old_token_client.credentials(
            HTTP_AUTHORIZATION=f'Bearer {old_access}'
        )
        profile_response = old_token_client.get('/api/users/profile/')
        refresh_response = self.client.post('/api/users/token/refresh/', {
            'refresh': old_refresh,
        })

        self.assertEqual(profile_response.status_code, 401)
        self.assertEqual(refresh_response.status_code, 401)
