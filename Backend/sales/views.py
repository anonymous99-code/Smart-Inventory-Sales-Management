from rest_framework import generics

from accounts.permissions import IsOwnerOrStaff

from .models import Sale
from .serializers import SaleSerializer


class SaleListCreateAPIView(
    generics.ListCreateAPIView
):
    queryset = Sale.objects.all().order_by(
        "-created_at"
    )

    serializer_class = SaleSerializer
    permission_classes = [IsOwnerOrStaff]


class SaleDetailAPIView(
    generics.RetrieveAPIView
):
    queryset = Sale.objects.all()

    serializer_class = SaleSerializer
    permission_classes = [IsOwnerOrStaff]