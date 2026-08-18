from rest_framework import generics

from accounts.permissions import (
    IsOwnerOrStaffWithDeleteRestriction
)

from .models import Customer
from .serializers import CustomerSerializer


class CustomerListCreateAPIView(
    generics.ListCreateAPIView
):
    queryset = Customer.objects.all().order_by(
        "-created_at"
    )

    serializer_class = CustomerSerializer

    permission_classes = [
        IsOwnerOrStaffWithDeleteRestriction
    ]


class CustomerDetailAPIView(
    generics.RetrieveUpdateDestroyAPIView
):
    queryset = Customer.objects.all()

    serializer_class = CustomerSerializer

    permission_classes = [
        IsOwnerOrStaffWithDeleteRestriction
    ]