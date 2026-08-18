from django.contrib import admin
from .models import Supplier


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "company_name",
        "contact_person",
        "email",
        "phone",
        "created_at",
    )

    search_fields = (
        "company_name",
        "contact_person",
        "email",
        "phone",
    )

    ordering = (
        "company_name",
    )

    list_filter = (
        "created_at",
    )

    date_hierarchy = "created_at"

    list_per_page = 20