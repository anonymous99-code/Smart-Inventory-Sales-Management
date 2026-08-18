from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    BusinessSettings,
    NotificationPreference,
    Notification,
)
from .serializers import (
    BusinessSettingsSerializer,
    NotificationPreferenceSerializer,
    NotificationSerializer,
)


class BusinessSettingsAPIView(generics.RetrieveUpdateAPIView):
    """
    Handles global business variables (Singleton metadata record bound to pk=1).
    """
    serializer_class = BusinessSettingsSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        settings, _ = BusinessSettings.objects.get_or_create(pk=1)
        return settings


class NotificationPreferenceAPIView(generics.RetrieveUpdateAPIView):
    """
    Fetches or updates the notification delivery settings for the authenticated user.
    """
    serializer_class = NotificationPreferenceSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        preferences, _ = NotificationPreference.objects.get_or_create(user=self.request.user)
        return preferences


class NotificationListAPIView(generics.ListAPIView):
    """
    Returns a list of all system alerts targeting the authenticated profile.
    """
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by("-created_at")


class NotificationUnreadCountAPIView(APIView):
    """
    Returns the live total count of unread messages for the UI counter badges.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        count = Notification.objects.filter(user=request.user, is_read=False).count()
        return Response({"count": count}, status=status.HTTP_200_OK)



class MarkNotificationAsReadAPIView(generics.UpdateAPIView):
    """
    Toggles an individual notification's read state.
    """
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


class MarkAllNotificationsAsReadAPIView(APIView):
    """
    Performs a high-speed bulk database update to mark all current alerts as read.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        unread_alerts = Notification.objects.filter(user=request.user, is_read=False)
        updated_count = unread_alerts.update(is_read=True)
        
        return Response(
            {
                "message": "All notifications marked as read successfully.",
                "updated_count": updated_count
            }, 
            status=status.HTTP_200_OK
        )


class DeleteNotificationAPIView(generics.DestroyAPIView):
    """
    Safely purges or clears an individual notification instance from the table.
    """
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)
