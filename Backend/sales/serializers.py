from django.db import transaction
from rest_framework import serializers

from .models import Sale, SaleItem
from products.models import Product
from inventory.models import InventoryTransaction
from business_settings.services import create_notification
from business_settings.models import Notification


class SaleItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    class Meta:
        model = SaleItem
        fields = [
            "id",
            "product",
            "product_name",
            "quantity",
            "price",
            "subtotal",
        ]
        read_only_fields = [
            "id",
            "product_name",
            "price",
            "subtotal",
        ]


class SaleSerializer(serializers.ModelSerializer):
    items = SaleItemSerializer(many=True)
    customer_name = serializers.SerializerMethodField()

    class Meta:
        model = Sale
        fields = [
            "id",
            "customer",
            "customer_name",
            "items",
            "total_amount",
            "payment_method",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "customer_name",
            "total_amount",
            "created_at",
        ]

    def get_customer_name(self, obj):
        if obj.customer:
            return f"{obj.customer.first_name} {obj.customer.last_name}".strip()
        return "Walk-in Customer"

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop("items")

        if not items_data:
            raise serializers.ValidationError(
                {"items": "A sale must contain at least one item."}
            )

        request_obj = self.context.get("request")

        sale = Sale.objects.create(**validated_data)
        total_amount = 0

        for item_data in items_data:
            product_instance = item_data["product"]
            quantity = item_data["quantity"]

            if quantity <= 0:
                raise serializers.ValidationError(
                    {"items": "Quantity must be greater than zero."}
                )

            product = Product.objects.select_for_update().get(id=product_instance.id)

            if product.quantity < quantity:
                raise serializers.ValidationError(
                    {"items": f"Insufficient stock for {product.name}. Available: {product.quantity}."}
                )

            price = product.selling_price
            subtotal = price * quantity

            SaleItem.objects.create(
                sale=sale,
                product=product,
                quantity=quantity,
                price=price,
                subtotal=subtotal,
            )

            product.quantity -= quantity
            product.save(update_fields=["quantity"])

            InventoryTransaction.objects.create(
                product=product,
                transaction_type="OUT",
                quantity=quantity,
                reference=f"Sale #{sale.id}"
            )

            if product.quantity <= product.minimum_stock:
                if request_obj and request_obj.user and request_obj.user.is_authenticated:
                    
                    already_notified = Notification.objects.filter(
                        user=request_obj.user,
                        notification_type="LOW_STOCK",
                        title="Low Stock Alert",
                        message__icontains=product.name,
                        is_read=False,
                    ).exists()

                    if not already_notified:
                        create_notification(
                            user=request_obj.user,
                            notification_type="LOW_STOCK",
                            title="Low Stock Alert",
                            message=(
                                f"{product.name} is low on stock. "
                                f"Only {product.quantity} unit(s) remaining."
                            ),
                        )

            total_amount += subtotal

        sale.total_amount = total_amount
        sale.save(update_fields=["total_amount"])

        if request_obj and request_obj.user and request_obj.user.is_authenticated:
            create_notification(
                user=request_obj.user,
                notification_type="SALE",
                title="New Sale",
                message=(
                    f"Sale #{sale.id} was completed "
                    f"successfully for ₦{total_amount}."
                ),
            )

        return sale
