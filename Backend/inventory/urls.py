from django.urls import path

from .views import (
    InventoryTransactionListCreateAPIView,
    InventoryTransactionDetailAPIView,
)


urlpatterns = [
    path(
        "",
        InventoryTransactionListCreateAPIView.as_view(),
        name="inventory-list-create",
    ),

    path(
        "<int:pk>/",
        InventoryTransactionDetailAPIView.as_view(),
        name="inventory-detail",
    ),
]