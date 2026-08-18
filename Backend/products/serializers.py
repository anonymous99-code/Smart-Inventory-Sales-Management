from rest_framework import serializers

from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    supplier_name = serializers.CharField(
        source="supplier.company_name",
        read_only=True
    )

    stock_status = serializers.SerializerMethodField()

    class Meta:
        model = Product

        fields = [
            "id",
            "name",
            "barcode",
            "category",
            "category_name",
            "supplier",
            "supplier_name",
            "image",
            "quantity",
            "cost_price",
            "selling_price",
            "minimum_stock",
            "stock_status",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "category_name",
            "supplier_name",
            "stock_status",
            "created_at",
            "updated_at",
        ]

    def get_stock_status(self, obj):
        if obj.quantity == 0:
            return "OUT_OF_STOCK"

        if obj.quantity <= obj.minimum_stock:
            return "LOW_STOCK"

        return "IN_STOCK"