from rest_framework import serializers

from .models import InventoryTransaction


class InventoryTransactionSerializer(
    serializers.ModelSerializer
):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    transaction_type_display = serializers.CharField(
        source="get_transaction_type_display",
        read_only=True
    )

    class Meta:
        model = InventoryTransaction

        fields = [
            "id",
            "product",
            "product_name",
            "transaction_type",
            "transaction_type_display",
            "quantity",
            "reference",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "product_name",
            "transaction_type_display",
            "reference",
            "created_at",
        ]