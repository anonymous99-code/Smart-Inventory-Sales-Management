from rest_framework import serializers

from .models import Supplier


class SupplierSerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Supplier

        fields = [
            "id",
            "company_name",
            "contact_person",
            "email",
            "phone",
            "address",
            "product_count",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "product_count",
            "created_at",
        ]

    def get_product_count(self, obj):
        return obj.products.count()