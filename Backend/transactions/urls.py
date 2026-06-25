from django.urls import path
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .views import (
    DepositView,
    TransactionHistoryView,
    TransactionReceiptView,
    TransactionStatementView,
    TransferView,
    WithdrawView,
)


@api_view(['GET'])
def api_overview(request):
    return Response({
        'transfer': request.build_absolute_uri('transfer/'),
        'deposit': request.build_absolute_uri('deposit/'),
        'withdraw': request.build_absolute_uri('withdraw/'),
        'history': request.build_absolute_uri('history/'),
        'statement': request.build_absolute_uri('statement/'),
    })


urlpatterns = [
    path('', api_overview, name='transactions_overview'),
    path('transfer/', TransferView.as_view(), name='transfer'),
    path('deposit/', DepositView.as_view(), name='deposit'),
    path('withdraw/', WithdrawView.as_view(), name='withdraw'),

    path('history/', TransactionHistoryView.as_view(), name='transaction_history'),
    path('statement/', TransactionStatementView.as_view(), name='transaction_statement'),
    path(
        '<uuid:transaction_id>/receipt/',
        TransactionReceiptView.as_view(),
        name='transaction_receipt',
    ),
]
