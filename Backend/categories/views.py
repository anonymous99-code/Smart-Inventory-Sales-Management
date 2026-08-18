from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError

from accounts.permissions import IsOwnerOrReadOnly 
from .models import Category
from .serializers import CategorySerializer


class CategoryListCreateAPIView(generics.ListCreateAPIView):
    """
    Handles listing categories (Open to all authenticated profiles)
    and creating categories (Restricted strictly via IsOwnerOrReadOnly checks).
    """
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]


class CategoryDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    """
    Handles fetching, updating, or deleting a specific category.
    Includes an atomic safety catch preventing the deletion of active categories.
    """
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]

    def perform_destroy(self, instance):
        if instance.products.exists():
            raise ValidationError(
                {
                    "error": "This category cannot be deleted because it contains products."
                }
            )
        instance.delete()
