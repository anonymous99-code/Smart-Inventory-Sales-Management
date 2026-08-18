from django.urls import path
from .views import (
    BusinessSettingsAPIView,
    NotificationPreferenceAPIView,
    NotificationListAPIView,
    NotificationUnreadCountAPIView,
    MarkNotificationAsReadAPIView,       
    MarkAllNotificationsAsReadAPIView,  
    DeleteNotificationAPIView,          
)

urlpatterns = [
    path(
        "settings/", 
        BusinessSettingsAPIView.as_view(), 
        name="business-settings"
    ),

    path(
        "notifications/preferences/",
        NotificationPreferenceAPIView.as_view(),
        name="notification-preferences"
    ),

    path(
        "notifications/list/",
        NotificationListAPIView.as_view(),
        name="notification-list"
    ),

    path(
        "notifications/unread-count/",
        NotificationUnreadCountAPIView.as_view(),
        name="notification-unread-count"
    ),

    path(
        "notifications/<int:pk>/read/",
        MarkNotificationAsReadAPIView.as_view(),
        name="notification-mark-read"
    ),

    path(
        "notifications/mark-all-read/",
        MarkAllNotificationsAsReadAPIView.as_view(),
        name="notification-mark-all-read"
    ),

    path(
        "notifications/<int:pk>/delete/",
        DeleteNotificationAPIView.as_view(),
        name="notification-delete"
    ),
]
