from .models import Notification


def create_notification(user, notification_type, title, message, transaction_id=None):
    """Helper function to create notifications"""
    return Notification.objects.create(
        user=user,
        notification_type=notification_type,
        title=title,
        message=message,
        related_transaction_id=transaction_id
    )
