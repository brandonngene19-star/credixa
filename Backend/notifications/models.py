from django.db import models
from users.models import User
import uuid


class Notification(models.Model):
    NOTIFICATION_TYPES = (
        ('TRANSFER_SUCCESS', 'Transfer Success'),
        ('TRANSFER_RECEIVED', 'Transfer Received'),
        ('TRANSFER_FAILED', 'Transfer Failed'),
        ('DEPOSIT_SUCCESS', 'Deposit Success'),
        ('WITHDRAWAL_SUCCESS', 'Withdrawal Success'),
        ('LOW_BALANCE', 'Low Balance Alert'),
        ('ACCOUNT_UPDATE', 'Account Update'),
    )

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='notifications'
    )

    notification_type = models.CharField(
        max_length=50,
        choices=NOTIFICATION_TYPES
    )

    title = models.CharField(max_length=200)

    message = models.TextField()

    is_read = models.BooleanField(default=False)

    related_transaction_id = models.UUIDField(
        null=True,
        blank=True,
        help_text="ID of related transaction if applicable"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.notification_type} - {self.title}"
