from django.contrib import admin

from .models import InventoryTransaction


@admin.register(InventoryTransaction)
class InventoryTransactionAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "product",
        "transaction_type",
        "quantity",
        "created_at",
    )

    search_fields = (
        "product__name",
    )

    list_filter = (
        "transaction_type",
        "created_at",
    )

    ordering = (
        "-created_at",
    )

    date_hierarchy = "created_at"

    list_per_page = 20