const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

// GET dashboard data with Financial Health Engine
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get current month in YYYY-MM format
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    
    // Get user's monthly income
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const monthlyIncome = user.monthlyIncome || 0;
    
    // Get all transactions for current month
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);
    
    const transactions = await Transaction.find({
      userId,
      date: { $gte: startOfMonth, $lte: endOfMonth }
    });
    
    // Calculate totals
    const transactionIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    // Total income = monthly income + all income transactions
    const totalIncome = monthlyIncome + transactionIncome;
    
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    // Group expenses by category
    const expensesByCategory = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      });
    
    // Get budgets for current month
    const budgets = await Budget.find({
      userId,
      month: currentMonth
    });
    
    // Calculate budget vs actual spending
    const budgetProgress = budgets.map(budget => {
      const actualSpend = expensesByCategory[budget.category] || 0;
      const percentage = (actualSpend / budget.limitAmount) * 100;
      
      return {
        category: budget.category,
        limitAmount: budget.limitAmount,
        actualSpend: actualSpend,
        remaining: budget.limitAmount - actualSpend,
        percentage: percentage.toFixed(2)
      };
    });
    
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
    // We'll categorize expenses - for simplicity, we'll check if total expenses fit the rule
    // Needs should be <= 50%, Wants <= 30%, and Savings >= 20%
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
    
    // Calculate savings (total income - total expenses)
    const savings = totalIncome - totalExpenses;
    
    // Prepare response
    const response = {
      monthlyIncome,
      totalIncome,
      totalExpenses,
      savings,
      currency: user.currency || 'USD',
      budgetCycleDate: user.budgetCycleDate || 1,
      savingsGoal: user.savingsGoal || 20,
      expensesByCategory: Object.entries(expensesByCategory).map(([category, amount]) => ({
        category,
        amount
      })),
      budgetProgress,
      suggestions,
      transactions: transactions.slice(0, 10) // Return last 10 transactions
    };
    
    res.json(response);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

