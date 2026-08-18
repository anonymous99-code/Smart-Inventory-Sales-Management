from django.db import models

from django.conf import settings
from django.db import models


class BusinessSettings(models.Model):

    business_name = models.CharField(
        max_length=200,
        default="Smart Inventory"
    )

    business_email = models.EmailField(
        blank=True
    )

    phone = models.CharField(
        max_length=30,
        blank=True
    )

    address = models.TextField(
        blank=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.business_name


class NotificationPreference(models.Model):

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notification_preferences"
    )

    low_stock_alerts = models.BooleanField(
        default=True
    )

    new_sale_alerts = models.BooleanField(
        default=True
    )

    inventory_alerts = models.BooleanField(
        default=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"Notification preferences - {self.user.username}"


class BusinessSettings(models.Model):

    business_name = models.CharField(
        max_length=200,
        default="Smart Inventory"
    )

    business_email = models.EmailField(
        blank=True
    )

    phone = models.CharField(
        max_length=30,
        blank=True
    )

    address = models.TextField(
        blank=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.business_name


class Notification(models.Model):

    NOTIFICATION_TYPES = [
        ("SALE", "New Sale"),
        ("LOW_STOCK", "Low Stock"),
        ("INVENTORY", "Inventory Update"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )

    notification_type = models.CharField(
        max_length=20,
        choices=NOTIFICATION_TYPES,
    )

    title = models.CharField(
        max_length=200
    )

    message = models.TextField()

    is_read = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.title