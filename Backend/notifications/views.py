from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status, generics
from django.db.models import Q

from .models import Notification
from .serializers import NotificationSerializer, NotificationListSerializer


class NotificationListView(generics.ListAPIView):
    """Get all notifications for the logged-in user"""
    serializer_class = NotificationListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


class UnreadNotificationsView(generics.ListAPIView):
    """Get unread notifications count and list"""
    serializer_class = NotificationListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(
            user=self.request.user,
            is_read=False
        )

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'count': queryset.count(),
            'notifications': serializer.data
        })


class MarkAsReadView(APIView):
    """Mark a single notification as read"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, notification_id):
        try:
            notification = Notification.objects.get(
                id=notification_id,
                user=request.user
            )
            notification.is_read = True
            notification.save()

            serializer = NotificationSerializer(notification)
            return Response(serializer.data)

        except Notification.DoesNotExist:
            return Response({
                'error': 'Notification not found'
            }, status=status.HTTP_404_NOT_FOUND)


class MarkAllAsReadView(APIView):
    """Mark all notifications as read for the user"""
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        updated_count = Notification.objects.filter(
            user=request.user,
            is_read=False
        ).update(is_read=True)

        return Response({
            'message': f'{updated_count} notifications marked as read',
            'updated_count': updated_count
        })


class DeleteNotificationView(APIView):
    """Delete a single notification"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, notification_id):
        try:
            notification = Notification.objects.get(
                id=notification_id,
                user=request.user
            )
            notification.delete()

            return Response({
                'message': 'Notification deleted successfully'
            }, status=status.HTTP_204_NO_CONTENT)

        except Notification.DoesNotExist:
            return Response({
                'error': 'Notification not found'
            }, status=status.HTTP_404_NOT_FOUND)


class DeleteAllNotificationsView(APIView):
    """Delete all notifications for the logged-in user"""
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        deleted_count, _ = Notification.objects.filter(
            user=request.user
        ).delete()

        return Response({
            'message': f'{deleted_count} notifications deleted successfully',
            'deleted_count': deleted_count
        }, status=status.HTTP_200_OK)
