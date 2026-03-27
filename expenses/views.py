from rest_framework import generics, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Sum
from .models import Expense, Budget
from .serializers import ExpenseSerializer, BudgetSerializer

class ExpenseListCreateView(generics.ListCreateAPIView):
    queryset = Expense.objects.all().order_by('-created_at')
    serializer_class = ExpenseSerializer

class ExpenseDetailView(generics.RetrieveDestroyAPIView):
    queryset = Expense.objects.all()
    serializer_class = ExpenseSerializer
    lookup_url_kwarg = 'pk'
    lookup_field = 'id'

class BudgetListCreateView(generics.ListCreateAPIView):
    queryset = Budget.objects.order_by('-updated_at')
    serializer_class = BudgetSerializer

@api_view(['GET'])
def summary(request):
    total_spent = Expense.objects.aggregate(total=Sum('amount'))['total'] or 0
    categories = Expense.objects.values('category').annotate(total=Sum('amount')).order_by('-total')
    return Response({
        'total_spent': float(total_spent),
        'categories': [{'category': cat['category'], 'total': float(cat['total'])} for cat in categories]
    })

@api_view(['GET'])
def recent(request):
    recents = Expense.objects.order_by('-created_at')[:5]
    serializer = ExpenseSerializer(recents, many=True)
    return Response(serializer.data)
