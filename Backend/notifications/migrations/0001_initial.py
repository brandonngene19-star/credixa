# Generated migration for Notification model

from django.db import migrations, models
import django.db.models.deletion
import uuid


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('users', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='Notification',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('notification_type', models.CharField(
                    choices=[
                        ('TRANSFER_SUCCESS', 'Transfer Success'),
                        ('TRANSFER_RECEIVED', 'Transfer Received'),
                        ('TRANSFER_FAILED', 'Transfer Failed'),
                        ('DEPOSIT_SUCCESS', 'Deposit Success'),
                        ('WITHDRAWAL_SUCCESS', 'Withdrawal Success'),
                        ('LOW_BALANCE', 'Low Balance Alert'),
                        ('ACCOUNT_UPDATE', 'Account Update'),
                    ],
                    max_length=50
                )),
                ('title', models.CharField(max_length=200)),
                ('message', models.TextField()),
                ('is_read', models.BooleanField(default=False)),
                ('related_transaction_id', models.UUIDField(
                    blank=True,
                    help_text='ID of related transaction if applicable',
                    null=True
                )),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='notifications', to='users.user')),
            ],
            options={
                'ordering': ['-created_at'],
            },
        ),
    ]
