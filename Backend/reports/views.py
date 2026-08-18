from decimal import Decimal
from datetime import timedelta

from django.db.models import Sum, Count, F
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from products.models import Product
from sales.models import Sale, SaleItem
from .serializers import ReportsSerializer


class ReportsAPIView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ReportsSerializer

    def get(self, request):
        
        period = request.query_params.get("period", "all")
        now = timezone.now()

        if period == "today":
            start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif period == "week":
            start_date = (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
        elif period == "month":
            start_date = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        elif period == "year":
            start_date = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
        else:
            start_date = None

        
        sales_queryset = Sale.objects.all()
        if start_date:
            sales_queryset = sales_queryset.filter(created_at__gte=start_date)

       
        sales_data = sales_queryset.aggregate(
            total_revenue=Sum("total_amount"),
            total_sales=Count("id"),
        )
        total_revenue = sales_data["total_revenue"] or Decimal("0.00")
        total_sales = sales_data["total_sales"] or 0

        
        total_products = Product.objects.count()
        inventory_data = Product.objects.aggregate(total_inventory_units=Sum("quantity"))
        total_inventory_units = inventory_data["total_inventory_units"] or 0

        
        low_stock_count = Product.objects.filter(quantity__lte=F("minimum_stock")).count()

        
        sale_items_queryset = SaleItem.objects.all()
        if start_date:
            sale_items_queryset = sale_items_queryset.filter(sale__created_at__gte=start_date)

        top_products = list(
            sale_items_queryset.values("product_id", "product__name")
            .annotate(
                units_sold=Sum("quantity"),
                revenue=Sum("subtotal"),
            )
            .order_by("-units_sold")[:5]
        )

        
        raw_recent_sales = (
            sales_queryset.select_related("customer")
            .order_by("-created_at")[:10]
        )
        
        recent_sales = []
        for sale in raw_recent_sales:
            recent_sales.append({
                "id": sale.id,
                "total_amount": sale.total_amount,
                "payment_method": sale.payment_method,
                "created_at": sale.created_at,
                "customer_name": f"{sale.customer.first_name} {sale.customer.last_name}".strip() if sale.customer else "Walk-in Customer"
            })

        
        data = {
            "period": period,
            "total_revenue": total_revenue,
            "total_sales": total_sales,
            "total_products": total_products,
            "total_inventory_units": total_inventory_units,
            "low_stock_count": low_stock_count,
            "top_products": top_products,
            "recent_sales": recent_sales,
        }

        serializer = self.get_serializer(instance=data)
        return Response(serializer.data, status=status.HTTP_200_OK)
