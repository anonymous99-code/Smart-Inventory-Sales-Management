from datetime import timedelta
from django.db.models import Sum, F, Q, DecimalField, ExpressionWrapper
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from products.models import Product
from customers.models import Customer
from sales.models import Sale, SaleItem

class DashboardAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # BASIC STATISTICS
        total_products = Product.objects.count()
        total_customers = Customer.objects.count()
        total_sales = Sale.objects.count()
        
        # FIX: Get the total count of low stock items globally
        low_stock_count = Product.objects.filter(quantity__lte=F('minimum_stock')).count()
        
        # FIX: Fetch the actual list items separately using a unique variable name
        low_stock_products = (
            Product.objects.filter(quantity__lte=F('minimum_stock'))
            .select_related('category')
            .order_by('quantity')[:5]
        )
        
        low_stock_data = []
        for product in low_stock_products:
            low_stock_data.append({
                "id": product.id,
                "name": product.name,
                "quantity": product.quantity,
                "minimum_stock": product.minimum_stock,
                "category": product.category.name if product.category else "No Category", # Guard against null foreign keys
            })

        # REVENUE - LAST 30 DAYs
        month_ago = timezone.now() - timedelta(days=30)
        monthly_revenue = (
            Sale.objects
            .filter(created_at__gte=month_ago)
            .aggregate(total=Sum("total_amount"))["total"] or 0
        )

        profit_expression = ExpressionWrapper(
            (F("price") - F("product__cost_price")) * F("quantity"),
            output_field=DecimalField(max_digits=12, decimal_places=2),
        )

        total_profit = (
            SaleItem.objects
            .aggregate(total=Sum(profit_expression))["total"] or 0
        )

        # =========================
        # MONTHLY REVENUE & PROFIT CHART
        # =========================
        monthly_revenue_chart = (
            Sale.objects
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(revenue=Sum("total_amount"))
            .order_by("month")
        )

        monthly_profit_chart = (
            SaleItem.objects
            .annotate(month=TruncMonth("sale__created_at"))
            .values("month")
            .annotate(profit=Sum(profit_expression))
            .order_by("month")
        )

        profit_by_month = {}
        for item in monthly_profit_chart:
            if item["month"]:
                month_str = item["month"].strftime("%b %Y")
                profit_by_month[month_str] = float(item["profit"] or 0)

        combined_chart_data = []
        for item in monthly_revenue_chart:
            if item["month"]:
                month_str = item["month"].strftime("%b %Y")
                combined_chart_data.append({
                    "month": month_str,
                    "revenue": float(item["revenue"] or 0),
                    "profit": profit_by_month.get(month_str, 0.0),
                })

        # =========================
        # RECENT SALES
        # =========================
        # FIX: Added select_related to prevent N+1 query database hits
        recent_sales = Sale.objects.select_related('customer').order_by("-created_at")[:5]
        recent_sales_data = []
        for sale in recent_sales:
            if sale.customer:
                customer_name = f"{sale.customer.first_name} {sale.customer.last_name}"
            else:
                customer_name = "Walk-in Customer"
                
            recent_sales_data.append({
                "id": sale.id,
                "customer": customer_name,
                "amount": float(sale.total_amount),
                "date": sale.created_at,
            })

        # =========================
        # RESPONSE
        # =========================
        # FIX: Removed duplicate key definition
        return Response({
            "total_products": total_products,
            "total_customers": total_customers,
            "total_sales": total_sales,
            "low_stock": low_stock_count, 
            "monthly_revenue": float(monthly_revenue),
            "total_profit": float(total_profit),
            "revenue_data": combined_chart_data,
            "recent_sales": recent_sales_data,
            "low_stock_products": low_stock_data,
        })
