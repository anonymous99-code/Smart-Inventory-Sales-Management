from django.db import transaction

from rest_framework import generics
from rest_framework.exceptions import ValidationError

from accounts.permissions import IsOwnerOrStaff

from products.models import Product

from .models import InventoryTransaction
from .serializers import InventoryTransactionSerializer

from business_settings.services import create_notification


class InventoryTransactionListCreateAPIView(
    generics.ListCreateAPIView
):
    serializer_class = InventoryTransactionSerializer
    permission_classes = [IsOwnerOrStaff]

    def get_queryset(self):
        return (
            InventoryTransaction.objects
            .select_related("product")
            .order_by("-created_at")
        )

    @transaction.atomic
    def perform_create(self, serializer):

        product_id = serializer.validated_data["product"].id

        transaction_type = serializer.validated_data[
            "transaction_type"
        ]

        quantity = serializer.validated_data[
            "quantity"
        ]

        product = Product.objects.select_for_update().get(
            id=product_id
        )

        if transaction_type == "OUT":

            if product.quantity < quantity:
                raise ValidationError(
                    {
                        "quantity": (
                            "Insufficient stock. "
                            f"Available stock: "
                            f"{product.quantity}"
                        )
                    }
                )

            product.quantity -= quantity

        elif transaction_type == "IN":

            product.quantity += quantity

        product.save(
            update_fields=[
                "quantity",
                "updated_at",
            ]
        )

        inventory_transaction = serializer.save()

        create_notification(
    user=self.request.user,
    notification_type="INVENTORY",
    title="Inventory Updated",
    message=(
        f"{product.name}: "
        f"{transaction_type} {quantity} unit(s). "
        f"Current stock: {product.quantity}."
    ),
)


class InventoryTransactionDetailAPIView(
    generics.RetrieveAPIView
):
    queryset = (
        InventoryTransaction.objects
        .select_related("product")
    )

    serializer_class = InventoryTransactionSerializer
    permission_classes = [IsOwnerOrStaff]