from django.urls import path

from .views import UserAccountsView

urlpatterns = [
    path('', UserAccountsView.as_view()),
]