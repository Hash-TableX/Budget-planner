# Budget Planner - Project Folder Structure

```
budget-planner/
│
├── backend/                          # Node.js/Express Backend
│   ├── models/                       # Mongoose Schemas
│   │   ├── User.js                  # User schema (name, email, password, monthlyIncome)
│   │   ├── Transaction.js           # Transaction schema (userId, amount, type, category, date, description)
│   │   └── Budget.js                # Budget schema (userId, category, limitAmount, month)
│   │
│   ├── routes/                       # API Routes
│   │   ├── auth.js                  # Authentication routes (register, login)
│   │   ├── transactions.js          # Transaction CRUD endpoints
│   │   ├── budgets.js               # Budget CRUD endpoints
│   │   └── dashboard.js             # Dashboard endpoint with Financial Health Engine
│   │
│   ├── middleware/                   # Express Middleware
│   │   └── auth.js                  # JWT authentication middleware
│   │
│   ├── server.js                    # Express server entry point
│   ├── package.json                 # Backend dependencies
│   ├── .env.example                 # Environment variables template
│   └── .gitignore                   # Git ignore file
│
├── frontend/                         # React Frontend
│   ├── public/                      # Static assets
│   │   └── vite.svg                 # Vite logo
│   │
│   ├── src/                         # React source code
│   │   ├── components/              # React Components
│   │   │   ├── Dashboard.jsx       # Main dashboard with charts, progress bars, insights
│   │   │   ├── Login.jsx           # Login component
│   │   │   └── Register.jsx        # Registration component
│   │   │
│   │   ├── services/                # API Service Layer
│   │   │   └── api.js              # Axios API client configuration
│   │   │
│   │   ├── App.jsx                  # Main App component
│   │   ├── main.jsx                 # React entry point
│   │   ├── index.css                # Global styles with Tailwind
│   │   └── App.css                  # Additional component styles
│   │
│   ├── index.html                   # HTML template
│   ├── package.json                 # Frontend dependencies
│   ├── vite.config.js               # Vite configuration
│   ├── tailwind.config.js           # Tailwind CSS configuration
│   └── postcss.config.js            # PostCSS configuration
│
├── README.md                         # Project documentation
└── PROJECT_STRUCTURE.md             # This file

```

## Key Files Description

### Backend Models

**User.js**: Mongoose schema for user authentication and profile
- Fields: name, email, password (hashed), monthlyIncome
- Password is automatically hashed before saving

**Transaction.js**: Schema for income and expense transactions
- Fields: userId, amount, type (income/expense), category, date, description
- Indexed on userId and date for efficient queries

**Budget.js**: Schema for monthly budget limits per category
- Fields: userId, category, limitAmount, month (YYYY-MM format)
- Unique constraint on userId + category + month combination

### Backend Routes

**auth.js**: User registration and login endpoints

**transactions.js**: Full CRUD operations for transactions
- GET /api/transactions - List all user transactions
- POST /api/transactions - Create new transaction
- PUT /api/transactions/:id - Update transaction
- DELETE /api/transactions/:id - Delete transaction

**budgets.js**: Full CRUD operations for budgets
- GET /api/budgets - List all user budgets
- POST /api/budgets - Create new budget
- PUT /api/budgets/:id - Update budget
- DELETE /api/budgets/:id - Delete budget

**dashboard.js**: GET /api/dashboard endpoint
- Aggregates transaction and budget data
- Implements Financial Health Engine with three logic checks:
  1. Expense threshold (80% of income)
  2. Budget overrun alerts
  3. 50/30/20 rule validation
- Returns formatted data for frontend visualization

### Frontend Components

**Dashboard.jsx**: Main dashboard component
- Fetches data from /api/dashboard endpoint
- Displays summary cards (Income, Expenses, Savings)
- Pie chart visualization using Recharts
- Progress bars for budget tracking
- Insights section showing financial health suggestions

**Login.jsx** & **Register.jsx**: Authentication components with form validation

### Services

**api.js**: Axios-based API client
- Centralized API configuration
- Automatic token injection via interceptors
- Organized API methods for auth, transactions, budgets, and dashboard

