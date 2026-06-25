from django.contrib import admin
from django.urls import path, include
from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
def api_root(request):
    return Response({
        'users': request.build_absolute_uri('api/users/'),
        'transactions': request.build_absolute_uri('api/transactions/'),
        'notifications': request.build_absolute_uri('api/notifications/'),
        'admin': request.build_absolute_uri('admin/'),
    })

urlpatterns = [
    path('', api_root, name='api_root'),
    path('admin/', admin.site.urls),
    path('api/users/', include('users.urls')),
    path('api/transactions/', include('transactions.urls')),
    path('api/accounts/', include('accounts.urls')),
    path('api/notifications/', include('notifications.urls')),
]
