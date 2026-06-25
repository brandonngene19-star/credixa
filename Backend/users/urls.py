
from django.urls import path
from .views import (
    LoginView,
    PasswordChangeView,
    ProfileView,
    RevocationAwareTokenRefreshView,
    RegisterView,
    api_overview,
)

urlpatterns = [
    path('', api_overview, name='api_overview'),

    path('register/', RegisterView.as_view(), name='register'),

    path('login/', LoginView.as_view(), name='token_obtain_pair'),

    path('profile/', ProfileView.as_view(), name='profile'),

    path(
        'change-password/',
        PasswordChangeView.as_view(),
        name='change_password',
    ),

    path(
        'token/refresh/',
        RevocationAwareTokenRefreshView.as_view(),
        name='token_refresh',
    ),
]
