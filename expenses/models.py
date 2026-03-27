import uuid
from django.db import models

CATEGORIES = [
    ('Food', 'Food'),
    ('Rent', 'Rent'),
    ('Textbooks', 'Textbooks'),
    ('Transport', 'Transport'),
    ('Entertainment', 'Entertainment'),
    ('Other', 'Other'),
]

class Expense(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(max_length=20, choices=CATEGORIES)
    date = models.DateField()
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

class Budget(models.Model):
    monthly_budget = models.DecimalField(max_digits=10, decimal_places=2)
    updated_at = models.DateTimeField(auto_now=True)
