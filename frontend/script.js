// API base URL
const API_BASE = '/api/';

// Load data on page load
document.addEventListener('DOMContentLoaded', async function() {
    await loadData();
    document.getElementById('date').valueAsDate = new Date();
});

// Form submission
document.getElementById('expenseForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const expense = {
        amount: parseFloat(document.getElementById('amount').value),
        category: document.getElementById('category').value,
        date: document.getElementById('date').value,
        description: document.getElementById('description').value,
    };
    
    try {
        await fetch(`${API_BASE}expenses/`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(expense)
        });
        this.reset();
        document.getElementById('date').valueAsDate = new Date();
        await loadData();
    } catch (error) {
        alert('Error adding expense: ' + error);
    }
});

// Load data from API
async function loadData() {
    try {
        const [expensesRes, budgetRes, summaryRes, recentRes] = await Promise.all([
            fetch(`${API_BASE}expenses/`),
            fetch(`${API_BASE}budget/`),
            fetch(`${API_BASE}summary/`),
            fetch(`${API_BASE}recent/`)
        ]);
        const expenses = await expensesRes.json();
        const budgets = await budgetRes.json();
        const summary = await summaryRes.json();
        const recent = await recentRes.json();
        
        monthlyBudget = budgets.length > 0 ? budgets[0].monthly_budget : 0;
        updateDashboard(summary);
        displayRecentExpenses(recent);
        document.getElementById('budgetDisplay').innerHTML = `Monthly Budget: $${monthlyBudget.toFixed(2)}`;
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Budget management
let monthlyBudget = 0;

async function setBudget() {
    const budgetInput = parseFloat(document.getElementById('monthlyBudget').value);
    if (isNaN(budgetInput) || budgetInput <= 0) {
        alert('Please enter a valid budget');
        return;
    }
    try {
        await fetch(`${API_BASE}budget/`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({monthly_budget: budgetInput})
        });
        monthlyBudget = budgetInput;
        document.getElementById('budgetDisplay').innerHTML = `Monthly Budget: $${monthlyBudget.toFixed(2)}`;
        await loadData();
    } catch (error) {
        alert('Error setting budget: ' + error);
    }
}

// Update dashboard using summary
function updateDashboard(summary) {
    const totalSpent = summary.total_spent;
    const remaining = monthlyBudget - totalSpent;
    
    document.getElementById('totalSpent').textContent = `$${totalSpent.toFixed(2)}`;
    document.getElementById('remainingBudget').textContent = `$${Math.max(0, remaining).toFixed(2)}`;
    document.getElementById('remainingBudget').style.color = remaining >= 0 ? '#4CAF50' : '#f44336';
    
    const breakdownList = document.getElementById('categoryBreakdown');
    breakdownList.innerHTML = '';
    summary.categories.forEach(cat => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${cat.category}:</strong> $${cat.total.toFixed(2)}`;
        breakdownList.appendChild(li);
    });
    
    if (summary.categories.length === 0) {
        breakdownList.innerHTML = '<li>No expenses yet</li>';
    }
}

// Display recent expenses
function displayRecentExpenses(recent) {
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

// Clear all data - DELETE all expenses
async function clearData() {
    if (confirm('Are you sure you want to clear all data?')) {
        try {
            const expensesRes = await fetch(`${API_BASE}expenses/`);
            const expenses = await expensesRes.json();
            await Promise.all(expenses.map(exp => fetch(`${API_BASE}expenses/${exp.id}/`, {method: 'DELETE'})));
            await fetch(`${API_BASE}budget/`, {method: 'DELETE'});
            monthlyBudget = 0;
            document.getElementById('monthlyBudget').value = '';
            document.getElementById('budgetDisplay').innerHTML = '';
            await loadData();
        } catch (error) {
            alert('Error clearing data: ' + error);
        }
    }
}
