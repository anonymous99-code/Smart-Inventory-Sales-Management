from rest_framework import serializers

from .models import (
    BusinessSettings,
    Notification,
    NotificationPreference,
)


class BusinessSettingsSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = BusinessSettings

        fields = [
            "id",
            "business_name",
            "business_email",
            "phone",
            "address",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "updated_at",
        ]

class NotificationPreferenceSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = NotificationPreference

        fields = [
            "low_stock_alerts",
            "new_sale_alerts",
            "inventory_alerts",
            "updated_at",
        ]

        read_only_fields = [
            "updated_at",
        ]

class NotificationSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = Notification

        fields = [
            "id",
            "notification_type",
            "title",
            "message",
            "is_read",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "notification_type",
            "title",
            "message",
            "created_at",
        ]