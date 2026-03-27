// Load data on page load
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    document.getElementById('date').valueAsDate = new Date();
});

// Budget management
let monthlyBudget = localStorage.getItem('monthlyBudget') || 0;

function setBudget() {
    const budgetInput = parseFloat(document.getElementById('monthlyBudget').value);
    if (isNaN(budgetInput) || budgetInput <= 0) {
        alert('Please enter a valid budget');
        return;
    }
    monthlyBudget = budgetInput;
    localStorage.setItem('monthlyBudget', monthlyBudget);
    updateDashboard();
    document.getElementById('budgetDisplay').innerHTML = `Monthly Budget: $${monthlyBudget.toFixed(2)}`;
}

// Form submission
document.getElementById('expenseForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const expense = {
        amount: parseFloat(document.getElementById('amount').value),
        category: document.getElementById('category').value,
        date: document.getElementById('date').value,
        description: document.getElementById('description').value,
        id: Date.now().toString()
    };
    
    // Save to localStorage
    let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    // Reset form
    this.reset();
    document.getElementById('date').valueAsDate = new Date();
    
    // Update dashboard
    loadData();
});

// Load and display data
function loadData() {
    const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    updateDashboard(expenses);
    displayRecentExpenses(expenses);
}

// Update dashboard summary and category breakdown
function updateDashboard(expenses = JSON.parse(localStorage.getItem('expenses')) || []) {
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = parseFloat(monthlyBudget) - totalSpent;
    
    document.getElementById('totalSpent').textContent = `$${totalSpent.toFixed(2)}`;
    document.getElementById('remainingBudget').textContent = `$${Math.max(0, remaining).toFixed(2)}`;
    document.getElementById('remainingBudget').style.color = remaining >= 0 ? '#4CAF50' : '#f44336';
    
    // Category breakdown
    const categoryTotals = {};
    expenses.forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });
    
    const breakdownList = document.getElementById('categoryBreakdown');
    breakdownList.innerHTML = '';
    Object.entries(categoryTotals).forEach(([cat, amt]) => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${cat}:</strong> $${amt.toFixed(2)}`;
        breakdownList.appendChild(li);
    });
    
    if (Object.keys(categoryTotals).length === 0) {
        breakdownList.innerHTML = '<li>No expenses yet</li>';
    }
}

// Display recent expenses (last 5)
function displayRecentExpenses(expenses) {
    const recent = expenses.slice(-5).reverse();
    const list = document.getElementById('recentExpenses');
    list.innerHTML = '';
    
    recent.forEach(exp => {
        const li = document.createElement('li');
        li.innerHTML = `${exp.date} - ${exp.category}: $${exp.amount.toFixed(2)} ${exp.description ? '- ' + exp.description : ''}`;
        list.appendChild(li);
    });
    
    if (recent.length === 0) {
        list.innerHTML = '<li>No expenses yet</li>';
    }
}

// Clear all data
function clearData() {
    if (confirm('Are you sure you want to clear all data?')) {
        localStorage.removeItem('expenses');
        localStorage.removeItem('monthlyBudget');
        monthlyBudget = 0;
        document.getElementById('monthlyBudget').value = '';
        document.getElementById('budgetDisplay').innerHTML = '';
        loadData();
    }
}
