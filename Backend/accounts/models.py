from django.db import models
from users.models import User
import uuid
import random
from decimal import Decimal


class BankAccount(models.Model):
    ACCOUNT_TYPES = (
        ('SAVINGS', 'Savings'),
        ('CURRENT', 'Current'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='accounts'
    )
    
    def generate_account_number():
        return str(random.randint(1000000000, 9999999999))

    account_number = models.CharField(max_length=12,
                                      unique=True,
                                      default=generate_account_number
                                      )

    account_type = models.CharField(
        max_length=20,
        choices=ACCOUNT_TYPES,
        default='SAVINGS'
    )

    balance = models.DecimalField(
        max_digits=20,
        decimal_places=2,
        default=Decimal('0.00')
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username}-{self.account_number}"
