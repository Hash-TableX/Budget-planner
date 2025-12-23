# Interactive Budget Planner - MERN Stack

A full-stack budget planning application built with MongoDB, Express, React, and Node.js.

## Features

- User authentication (Register/Login)
- Transaction management (CRUD operations)
- Budget management (CRUD operations)
- Financial Health Engine with intelligent suggestions
- Visual dashboard with charts and progress bars
- Real-time budget tracking

## Project Structure

```
budget-planner/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   └── Budget.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── budgets.js
│   │   └── dashboard.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd budget-planner/backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```
MONGODB_URI=mongodb://localhost:27017/budget-planner
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
```

4. Start the backend server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd budget-planner/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Transactions
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/:id` - Get transaction by ID
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Budgets
- `GET /api/budgets` - Get all budgets
- `GET /api/budgets/:id` - Get budget by ID
- `POST /api/budgets` - Create new budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

### Dashboard
- `GET /api/dashboard` - Get dashboard data with financial health insights

## Financial Health Engine

The dashboard endpoint includes three key logic checks:

1. **Expense Threshold Check**: Alerts if expenses exceed 80% of monthly income
2. **Budget Overrun Check**: Alerts when spending exceeds budget limits for specific categories
3. **50/30/20 Rule Check**: Validates spending against the recommended rule (50% needs, 30% wants, 20% savings)

## Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React (with Hooks)
- Vite
- Recharts for data visualization
- Axios for API calls
- Tailwind CSS for styling

## License

ISC

