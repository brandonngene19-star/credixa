from django.urls import path
from . import views

urlpatterns = [
    path('', views.NotificationListView.as_view(), name='notification-list'),
    path('unread/', views.UnreadNotificationsView.as_view(), name='unread-notifications'),
    path('<str:notification_id>/read/', views.MarkAsReadView.as_view(), name='mark-as-read'),
    path('mark-all-read/', views.MarkAllAsReadView.as_view(), name='mark-all-read'),
    path('<str:notification_id>/delete/', views.DeleteNotificationView.as_view(), name='delete-notification'),
    path('delete-all/', views.DeleteAllNotificationsView.as_view(), name='delete-all-notifications'),
]
