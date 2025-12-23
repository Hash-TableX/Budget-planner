import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { budgetsAPI, transactionsAPI } from '../services/api';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    limitAmount: '',
    month: new Date().toISOString().slice(0, 7) // YYYY-MM format
  });

  const categories = [
    'Food',
    'Transport',
    'Shopping',
    'Bills',
    'Entertainment',
    'Healthcare',
    'Education',
    'Travel',
    'Groceries',
    'Utilities',
    'Other'
  ];

  useEffect(() => {
    fetchBudgets();
    fetchTransactions();
  }, []);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const response = await budgetsAPI.getAll();
      setBudgets(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch budgets');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await transactionsAPI.getAll();
      setTransactions(response.data);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
  };

  // Calculate actual spending for each budget
  const getBudgetSpending = (budget) => {
    const currentMonth = budget.month;
    const budgetTransactions = transactions.filter(t => {
      const transactionMonth = new Date(t.date).toISOString().slice(0, 7);
      return transactionMonth === currentMonth && 
             t.type === 'expense' && 
             t.category === budget.category;
    });
    
    return budgetTransactions.reduce((sum, t) => sum + t.amount, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await budgetsAPI.create({
        ...formData,
        limitAmount: parseFloat(formData.limitAmount)
      });
      setFormData({
        category: '',
        limitAmount: '',
        month: new Date().toISOString().slice(0, 7)
      });
      setShowForm(false);
      fetchBudgets();
      fetchTransactions();
      window.dispatchEvent(new CustomEvent('budgetAdded'));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create budget');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) {
      return;
    }
    try {
      await budgetsAPI.delete(id);
      fetchBudgets();
      fetchTransactions();
      window.dispatchEvent(new CustomEvent('budgetAdded'));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete budget');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading budgets...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-white">Budgets</h1>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
            >
              Add Budget
            </button>
          )}
        </div>

        {showForm && (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold text-white mb-4">Add Budget</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-white/70 text-sm font-bold mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="" className="bg-slate-800">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-800">{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-white/70 text-sm font-bold mb-2">Limit Amount ($)</label>
                <input
                  type="number"
                  value={formData.limitAmount}
                  onChange={(e) => setFormData({ ...formData, limitAmount: e.target.value })}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm font-bold mb-2">Month</label>
                <input
                  type="month"
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold py-2 px-4 rounded-xl transition-all shadow-lg shadow-purple-500/30"
                >
                  Add Budget
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-2 px-4 rounded-xl transition-all border border-white/20"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {error && (
          <div className="bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl mb-4 backdrop-blur-sm">
            {error}
          </div>
        )}

        {budgets.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg p-12 text-center">
            <p className="text-lg text-white/50">No budgets set. Create one to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgets.map((budget, index) => {
              const actualSpend = getBudgetSpending(budget);
              const percentage = (actualSpend / budget.limitAmount) * 100;
              const remaining = budget.limitAmount - actualSpend;
              
              return (
                <motion.div
                  key={budget._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg p-6 hover:border-purple-500/50 transition-all duration-300 hover:shadow-purple-500/20 group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">{budget.category}</h3>
                      <p className="text-sm text-white/50">{budget.month}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(budget._id)}
                      className="text-pink-400 hover:text-pink-300 font-medium transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  
                  <div className="mt-6">
                    <div className="flex items-baseline justify-between mb-3">
                      <div>
                        <p className="text-sm text-white/50 mb-1">Spent</p>
                        <span className="text-2xl font-bold text-pink-400">${actualSpend.toFixed(2)}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-white/50 mb-1">Limit</p>
                        <span className="text-2xl font-bold text-emerald-400">${budget.limitAmount.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden mb-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(percentage, 100)}%` }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className={`h-3 rounded-full ${
                          percentage > 100
                            ? 'bg-gradient-to-r from-pink-500 to-red-500'
                            : percentage > 80
                            ? 'bg-gradient-to-r from-yellow-400 to-orange-500'
                            : 'bg-gradient-to-r from-emerald-400 to-teal-500'
                        }`}
                      ></motion.div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${
                        percentage > 100 ? 'text-pink-400' : 
                        percentage > 80 ? 'text-yellow-400' : 
                        'text-emerald-400'
                      }`}>
                        {percentage.toFixed(1)}% used
                      </span>
                      {remaining >= 0 ? (
                        <span className="text-emerald-400">${remaining.toFixed(2)} remaining</span>
                      ) : (
                        <span className="text-pink-400">${Math.abs(remaining).toFixed(2)} over</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Budgets;

