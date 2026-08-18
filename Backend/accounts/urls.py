from django.urls import path
from .views import (
    LoginAPIView,
    LogoutAPIView,
    MeAPIView,
    UserListCreateAPIView,
    UserDetailAPIView,
    ChangePasswordAPIView,
)

urlpatterns = [
    path("login/", LoginAPIView.as_view(), name="user-login"),
    path("logout/", LogoutAPIView.as_view(), name="user-logout"),
    path("me/", MeAPIView.as_view(), name="user-me"),
    path("users/", UserListCreateAPIView.as_view(), name="user-list-create"),
    path("users/<int:pk>/", UserDetailAPIView.as_view(), name="user-detail"),
    
    path("change-password/", ChangePasswordAPIView.as_view(), name="user-change-password"),
]
