from .models import (
    Notification,
    NotificationPreference,
)


def create_notification(
    user,
    notification_type,
    title,
    message,
):
    preferences, created = (
        NotificationPreference.objects.get_or_create(
            user=user
        )
    )

    preference_map = {
        "SALE": preferences.new_sale_alerts,
        "LOW_STOCK": preferences.low_stock_alerts,
        "INVENTORY": preferences.inventory_alerts,
    }

    # Notification type is disabled
    if not preference_map.get(
        notification_type,
        True
    ):
        return None

    return Notification.objects.create(
        user=user,
        notification_type=notification_type,
        title=title,
        message=message,
    )