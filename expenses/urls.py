from django.urls import path
from .views import (
    ExpenseListCreateView,
    ExpenseDetailView,
    BudgetListCreateView,
    summary,
    recent
)

urlpatterns = [
    path('expenses/', ExpenseListCreateView.as_view(), name='expense-list-create'),
    path('expenses/<uuid:pk>/', ExpenseDetailView.as_view(), name='expense-detail'),
    path('budget/', BudgetListCreateView.as_view(), name='budget-list-create'),
    path('summary/', summary, name='summary'),
    path('recent/', recent, name='recent'),
]
