from rest_framework import serializers


class ReportsSerializer(serializers.Serializer):

    period = serializers.CharField()

    total_revenue = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    total_sales = serializers.IntegerField()

    total_products = serializers.IntegerField()

    total_inventory_units = serializers.IntegerField()

    low_stock_count = serializers.IntegerField()

    top_products = serializers.ListField()

    recent_sales = serializers.ListField()