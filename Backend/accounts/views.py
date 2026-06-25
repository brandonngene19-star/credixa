from rest_framework.views import APIView

from rest_framework.response import Response

from rest_framework.permissions import IsAuthenticated

from .models import BankAccount

from .serializers import BankAccountSerializer


class UserAccountsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        accounts = BankAccount.objects.filter(
            user=request.user
        )

        serializer = BankAccountSerializer(
            accounts,
            many=True
        )

        return Response(serializer.data)