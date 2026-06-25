from rest_framework import generics
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from notifications.utils import create_notification
from .serializers import (
    LoginSerializer,
    PasswordChangeSerializer,
    ProfileSerializer,
    RevocationAwareTokenRefreshSerializer,
    RegisterSerializer,
)
from .models import User


class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer


class RevocationAwareTokenRefreshView(TokenRefreshView):
    serializer_class = RevocationAwareTokenRefreshSerializer


@api_view(['GET'])
def api_overview(request):
    return Response({
        'register': request.build_absolute_uri('register/'),
        'login': request.build_absolute_uri('login/'),
        'profile': request.build_absolute_uri('profile/'),
        'change_password': request.build_absolute_uri('change-password/'),
        'token_refresh': request.build_absolute_uri('token/refresh/'),
    })


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer




class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(ProfileSerializer(request.user).data)

    def patch(self, request):
        serializer = ProfileSerializer(
            request.user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        create_notification(
            user=request.user,
            notification_type='ACCOUNT_UPDATE',
            title='Profile updated',
            message='Your Credixa profile information was updated.',
        )

        return Response(serializer.data)


class PasswordChangeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PasswordChangeSerializer(
            data=request.data,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        create_notification(
            user=request.user,
            notification_type='ACCOUNT_UPDATE',
            title='Password changed',
            message=(
                'Your Credixa password was changed. '
                'Contact support immediately if this was not you.'
            ),
        )

        return Response({
            'message': 'Password changed successfully. Please sign in again.'
        })
