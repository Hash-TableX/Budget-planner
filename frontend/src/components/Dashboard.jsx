import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { dashboardAPI } from '../services/api';
import ShimmerLoader from './ShimmerLoader';
import Sparkline from './Sparkline';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Listen for custom events to refresh dashboard when data changes
  useEffect(() => {
    const handleRefresh = () => {
      fetchDashboardData();
    };
    window.addEventListener('transactionAdded', handleRefresh);
    window.addEventListener('budgetAdded', handleRefresh);
    window.addEventListener('profileUpdated', handleRefresh);
    return () => {
      window.removeEventListener('transactionAdded', handleRefresh);
      window.removeEventListener('budgetAdded', handleRefresh);
      window.removeEventListener('profileUpdated', handleRefresh);
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getDashboard();
      setDashboardData(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6">
                <ShimmerLoader />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-red-400 text-xl bg-white/10 backdrop-blur-xl rounded-2xl border border-red-500/30 p-6">
          {error}
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-white/70 text-xl">No data available</div>
      </div>
    );
  }

  const { monthlyIncome, totalIncome, totalExpenses, savings, expensesByCategory, budgetProgress, suggestions } = dashboardData;

  // Prepare data for pie chart
  const pieData = expensesByCategory.map((item, index) => ({
    name: item.category,
    value: item.amount,
    color: COLORS[index % COLORS.length]
  }));

  const savingsPercentage = monthlyIncome > 0 ? ((savings / monthlyIncome) * 100).toFixed(1) : 0;
  const expensesPercentage = monthlyIncome > 0 ? ((totalExpenses / monthlyIncome) * 100).toFixed(1) : 0;

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const summaryCards = [
    {
      title: 'Monthly Income',
      value: monthlyIncome,
      color: 'emerald',
      icon: '💰',
      sparkline: 'emerald'
    },
    {
      title: 'Total Income',
      value: totalIncome,
      color: 'emerald',
      icon: '📈',
      sparkline: 'emerald'
    },
    {
      title: 'Total Expenses',
      value: totalExpenses,
      color: 'pink',
      icon: '💸',
      sparkline: 'pink',
      subtitle: `${expensesPercentage}% of income`
    },
    {
      title: 'Savings',
      value: savings,
      color: savings >= 0 ? 'purple' : 'pink',
      icon: '💵',
      sparkline: savings >= 0 ? 'purple' : 'pink',
      subtitle: `${savingsPercentage}% of income`
    }
  ];

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold text-white mb-8"
        >
          Budget Dashboard
        </motion.h1>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {summaryCards.map((card, index) => (
            <motion.div
              key={card.title}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 cursor-pointer group hover:border-purple-500/50 transition-all duration-300 shadow-lg hover:shadow-purple-500/20"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-white/70 text-sm font-semibold mb-2">{card.title}</h3>
                  <p className={`text-3xl font-bold ${
                    card.color === 'emerald' ? 'text-emerald-400' :
                    card.color === 'purple' ? 'text-purple-400' :
                    'text-pink-400'
                  }`}>
                    ${card.value.toFixed(2)}
                  </p>
                  {card.subtitle && (
                    <p className="text-sm text-white/50 mt-1">{card.subtitle}</p>
                  )}
                </div>
                <div className="text-2xl opacity-70 group-hover:opacity-100 transition-opacity">
                  {card.icon}
                </div>
              </div>
              <div className="flex items-center justify-end mt-4">
                <Sparkline color={card.sparkline} />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Expenses Pie Chart */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-lg"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Expenses by Category</h2>
            {pieData.length > 0 ? (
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
            ) : (
              <div className="text-center text-white/50 py-12">No expense data available</div>
            )}
          </motion.div>

          {/* Budget Progress */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-lg"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Budget Tracking</h2>
            {budgetProgress.length > 0 ? (
              <div className="space-y-6">
                {budgetProgress.map((budget, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-white">{budget.category}</span>
                      <span className="text-sm text-white/70">
                        ${budget.actualSpend.toFixed(2)} / ${budget.limitAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(parseFloat(budget.percentage), 100)}%` }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className={`h-3 rounded-full ${
                          parseFloat(budget.percentage) > 100
                            ? 'bg-gradient-to-r from-pink-500 to-red-500'
                            : parseFloat(budget.percentage) > 80
                            ? 'bg-gradient-to-r from-yellow-400 to-orange-500'
                            : 'bg-gradient-to-r from-emerald-400 to-teal-500'
                        }`}
                      ></motion.div>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-white/50">{budget.percentage}% used</span>
                      {budget.remaining >= 0 ? (
                        <span className="text-xs text-emerald-400">${budget.remaining.toFixed(2)} remaining</span>
                      ) : (
                        <span className="text-xs text-pink-400">
                          ${Math.abs(budget.remaining).toFixed(2)} over budget
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center text-white/50 py-12">No budgets set for this month</div>
            )}
          </motion.div>
        </div>

        {/* Financial Health Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-lg"
        >
          <h2 className="text-2xl font-bold text-white mb-4">Financial Health Insights</h2>
          {suggestions && suggestions.length > 0 ? (
            <div className="space-y-4">
              {suggestions.map((suggestion, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-xl border-l-4 backdrop-blur-sm ${
                    suggestion.type === 'alert'
                      ? 'bg-red-500/20 border-red-500 text-red-200'
                      : suggestion.type === 'warning'
                      ? 'bg-yellow-500/20 border-yellow-500 text-yellow-200'
                      : 'bg-purple-500/20 border-purple-500 text-purple-200'
                  }`}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      {suggestion.type === 'alert' && (
                        <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      )}
                      {suggestion.type === 'warning' && (
                        <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      )}
                      {suggestion.type === 'info' && (
                        <svg className="h-5 w-5 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <div className="ml-3">
                      {suggestion.category && (
                        <p className="text-sm font-semibold mb-1">
                          {suggestion.category}
                        </p>
                      )}
                      <p className="text-sm">{suggestion.message}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center text-white/70 py-8">
              <svg className="mx-auto h-12 w-12 text-emerald-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-lg">Your financial health looks good! No issues detected.</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;

