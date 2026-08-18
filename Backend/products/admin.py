from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe  

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):

    list_display = (
        "product_image",
        "name",
        "barcode",
        "category",
        "supplier",
        "quantity",
        "stock_status",
        "selling_price",
    )

    search_fields = (
        "name",
        "barcode",
    )

    list_filter = (
        "category",
        "supplier",
    )

    ordering = (
        "name",
    )

    autocomplete_fields = (
        "category",
        "supplier",
    )

    date_hierarchy = "created_at"

    list_per_page = 20

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    fieldsets = (
        (
            "Basic Information",
            {
                "fields": (
                    "name",
                    "barcode",
                    "image",
                    "category",
                    "supplier",
                )
            },
        ),
        (
            "Stock",
            {
                "fields": (
                    "quantity",
                    "minimum_stock",
                )
            },
        ),
        (
            "Pricing",
            {
                "fields": (
                    "cost_price",
                    "selling_price",
                )
            },
        ),
        (
            "Dates",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )

    def product_image(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" width="45" height="45" style="border-radius:6px;" />',
                obj.image.url,
            )
        return "No Image"

    product_image.short_description = "Image"

    def stock_status(self, obj):
        if obj.quantity == 0:
            return mark_safe(
                '<span style="color:red;font-weight:bold;">Out of Stock</span>'
            )

        if obj.quantity <= obj.minimum_stock:
            return mark_safe(
                '<span style="color:orange;font-weight:bold;">Low Stock</span>'
            )

        return mark_safe(
            '<span style="color:green;font-weight:bold;">In Stock</span>'
        )

    stock_status.short_description = "Status"
