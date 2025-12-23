# Budget Planner - Key Code Snippets

## 1. Mongoose Schemas

### User Schema (`backend/models/User.js`)
```javascript
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  monthlyIncome: {
    type: Number,
    required: [true, 'Monthly income is required'],
    min: 0
  }
}, {
  timestamps: true
});
```

### Transaction Schema (`backend/models/Transaction.js`)
```javascript
const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: 0
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: [true, 'Transaction type is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
  description: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});
```

### Budget Schema (`backend/models/Budget.js`)
```javascript
const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  limitAmount: {
    type: Number,
    required: [true, 'Limit amount is required'],
    min: 0
  },
  month: {
    type: String,
    required: [true, 'Month is required'],
    match: [/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format']
  }
}, {
  timestamps: true
});

// Unique constraint: one budget per category per month per user
budgetSchema.index({ userId: 1, category: 1, month: 1 }, { unique: true });
```

## 2. Dashboard API with Financial Health Engine

### Financial Health Engine Logic (`backend/routes/dashboard.js`)
```javascript
// Financial Health Engine - Generate suggestions
const suggestions = [];

// Logic 1: Check if totalExpenses > 80% of monthlyIncome
if (totalExpenses > monthlyIncome * 0.8) {
  suggestions.push({
    type: 'warning',
    message: `Your expenses (${totalExpenses.toFixed(2)}) exceed 80% of your monthly income. Consider reducing expenses or finding ways to save more.`
  });
}

// Logic 2: Check if any category exceeds budget limit
budgetProgress.forEach(budget => {
  if (budget.actualSpend > budget.limitAmount) {
    suggestions.push({
      type: 'alert',
      category: budget.category,
      message: `You've exceeded your ${budget.category} budget by $${(budget.actualSpend - budget.limitAmount).toFixed(2)}. Limit: $${budget.limitAmount}, Spent: $${budget.actualSpend.toFixed(2)}`
    });
  }
});

// Logic 3: Check 50/30/20 rule (50% needs, 30% wants, 20% savings)
const savingsAmount = monthlyIncome - totalExpenses;
const savingsPercentage = (savingsAmount / monthlyIncome) * 100;
const expensesPercentage = (totalExpenses / monthlyIncome) * 100;

if (expensesPercentage > 80) {
  suggestions.push({
    type: 'info',
    message: `Your expenses are ${expensesPercentage.toFixed(1)}% of income. The 50/30/20 rule suggests: 50% needs, 30% wants, 20% savings. Your current savings rate is ${savingsPercentage.toFixed(1)}%.`
  });
} else if (savingsPercentage < 20) {
  suggestions.push({
    type: 'warning',
    message: `Your savings rate (${savingsPercentage.toFixed(1)}%) is below the recommended 20%. Try to increase your savings to meet the 50/30/20 rule.`
  });
}
```

## 3. React Dashboard Component

### Dashboard Component with Pie Chart and Progress Bars (`frontend/src/components/Dashboard.jsx`)
```javascript
import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { dashboardAPI } from '../services/api';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardAPI.getDashboard();
      setDashboardData(response.data);
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Pie Chart for expenses by category
  <ResponsiveContainer width="100%" height={300}>
    <PieChart>
      <Pie
        data={pieData}
        cx="50%"
        cy="50%"
        labelLine={false}
        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
        outerRadius={100}
        fill="#8884d8"
        dataKey="value"
      >
        {pieData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.color} />
        ))}
      </Pie>
      <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
      <Legend />
    </PieChart>
  </ResponsiveContainer>

  // Progress Bars for Budget Tracking
  {budgetProgress.map((budget, index) => (
    <div key={index}>
      <div className="flex justify-between items-center mb-2">
        <span className="font-semibold">{budget.category}</span>
        <span>${budget.actualSpend.toFixed(2)} / ${budget.limitAmount.toFixed(2)}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-4">
        <div
          className={`h-4 rounded-full ${
            parseFloat(budget.percentage) > 100 ? 'bg-red-500' :
            parseFloat(budget.percentage) > 80 ? 'bg-yellow-500' : 'bg-green-500'
          }`}
          style={{ width: `${Math.min(parseFloat(budget.percentage), 100)}%` }}
        ></div>
      </div>
    </div>
  ))}

  // Insights Section
  {suggestions.map((suggestion, index) => (
    <div key={index} className={`p-4 rounded-lg border-l-4 ${
      suggestion.type === 'alert' ? 'bg-red-50 border-red-500' :
      suggestion.type === 'warning' ? 'bg-yellow-50 border-yellow-500' :
      'bg-blue-50 border-blue-500'
    }`}>
      <p>{suggestion.message}</p>
    </div>
  ))}
};
```

## 4. API Service Layer

### Axios Configuration (`frontend/src/services/api.js`)
```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  }
);

// Dashboard API
export const dashboardAPI = {
  getDashboard: () => api.get('/dashboard')
};
```

## API Endpoints Summary

### Dashboard Endpoint Response Structure
```json
{
  "monthlyIncome": 5000,
  "totalIncome": 5000,
  "totalExpenses": 4200,
  "savings": 800,
  "expensesByCategory": [
    { "category": "Food", "amount": 1500 },
    { "category": "Transport", "amount": 500 }
  ],
  "budgetProgress": [
    {
      "category": "Food",
      "limitAmount": 1000,
      "actualSpend": 1500,
      "remaining": -500,
      "percentage": "150.00"
    }
  ],
  "suggestions": [
    {
      "type": "alert",
      "category": "Food",
      "message": "You've exceeded your Food budget by $500.00"
    },
    {
      "type": "warning",
      "message": "Your expenses (4200) exceed 80% of your monthly income..."
    }
  ]
}
```

