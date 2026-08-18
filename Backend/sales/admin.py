from django.contrib import admin

from .models import Sale, SaleItem


class SaleItemInline(admin.TabularInline):
    model = SaleItem
    extra = 0
    readonly_fields = (
        "subtotal",
    )


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "customer",
        "payment_method",
        "total_amount",
        "created_at",
    )

    search_fields = (
        "customer__first_name",
        "customer__last_name",
    )

    list_filter = (
        "payment_method",
        "created_at",
    )

    ordering = (
        "-created_at",
    )

    date_hierarchy = "created_at"

    readonly_fields = (
        "total_amount",
        "created_at",
    )

    inlines = [
        SaleItemInline,
    ]

    list_per_page = 20


@admin.register(SaleItem)
class SaleItemAdmin(admin.ModelAdmin):

    list_display = (
        "sale",
        "product",
        "quantity",
        "price",
        "subtotal",
    )

    search_fields = (
        "product__name",
    )

    ordering = (
        "-sale",
    )

    list_per_page = 20