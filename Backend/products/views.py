from rest_framework import generics

from accounts.permissions import IsOwnerOrReadOnly

from .models import Product
from .serializers import ProductSerializer


class ProductListCreateAPIView(
    generics.ListCreateAPIView
):
    queryset = (
        Product.objects
        .select_related("category", "supplier")
        .all()
        .order_by("-created_at")
    )

    serializer_class = ProductSerializer
    permission_classes = [IsOwnerOrReadOnly]


class ProductDetailAPIView(
    generics.RetrieveUpdateDestroyAPIView
):
    queryset = (
        Product.objects
        .select_related("category", "supplier")
        .all()
    )

    serializer_class = ProductSerializer
    permission_classes = [IsOwnerOrReadOnly]