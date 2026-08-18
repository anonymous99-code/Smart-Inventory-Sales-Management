from django.db import models
from categories.models import Category
from suppliers.models import Supplier


class Product(models.Model):
    name = models.CharField(max_length=200)

    barcode = models.CharField(
        max_length=100,
        unique=True
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="products"
    )

    supplier = models.ForeignKey(
        Supplier,
        on_delete=models.SET_NULL,
        null=True,
        related_name="products"
    )

    image = models.ImageField(
        upload_to="products/",
        blank=True,
        null=True
    )

    quantity = models.PositiveIntegerField(default=0)

    cost_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    selling_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    minimum_stock = models.PositiveIntegerField(default=5)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name