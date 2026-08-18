from rest_framework import generics

from accounts.permissions import IsOwnerOrReadOnly

from .models import Supplier
from .serializers import SupplierSerializer


class SupplierListCreateAPIView(
    generics.ListCreateAPIView
):
    queryset = Supplier.objects.all().order_by(
        "-created_at"
    )

    serializer_class = SupplierSerializer
    permission_classes = [IsOwnerOrReadOnly]


class SupplierDetailAPIView(
    generics.RetrieveUpdateDestroyAPIView
):
    queryset = Supplier.objects.all()

    serializer_class = SupplierSerializer
    permission_classes = [IsOwnerOrReadOnly]