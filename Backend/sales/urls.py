from django.urls import path

from .views import (
    SaleListCreateAPIView,
    SaleDetailAPIView,
)


urlpatterns = [
    path(
        "",
        SaleListCreateAPIView.as_view(),
        name="sale-list-create",
    ),

    path(
        "<int:pk>/",
        SaleDetailAPIView.as_view(),
        name="sale-detail",
    ),
]