import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { transactionsAPI } from '../services/api';
// Import icons for professional UX
import { X, Plus, DollarSign, Calendar, Tag, FileText, ChevronDown } from 'lucide-react';

// --- 1. MOVED OUTSIDE: Defines the input component once ---
const FloatingLabelInput = ({ 
  label, name, type = 'text', value, onChange, 
  required = false, placeholder, options, rows, icon: Icon 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value !== '' && value !== null && value !== undefined && String(value).trim() !== '';
  const shouldFloat = isFocused || hasValue;

  // UX Improvement: Prevent mouse scroll from changing numbers
  const handleWheel = (e) => {
    if (type === 'number') e.target.blur();
  };

  const baseInputStyles = `
    w-full bg-slate-800/50 backdrop-blur-sm border-2 rounded-xl text-white 
    outline-none transition-all duration-200 pl-11 pr-4
    ${isFocused ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-white/10 hover:border-white/20'}
    ${shouldFloat ? 'pt-7 pb-2' : 'py-3.5'}
  `;

  return (
    <div className="relative mb-5 group">
      {/* Icon */}
      <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isFocused ? 'text-purple-400' : 'text-white/30'}`}>
        {Icon ? <Icon size={18} /> : <div className="w-4 h-4" />} 
      </div>

      {/* Label */}
      <label
        htmlFor={name}
        className={`absolute left-11 transition-all duration-200 pointer-events-none ${
          shouldFloat
            ? 'top-2 text-xs text-purple-400 font-bold uppercase tracking-wider'
            : 'top-1/2 -translate-y-1/2 text-white/50 text-base'
        }`}
        style={{ zIndex: 10 }}
      >
        {label}
      </label>

      {/* Input Logic */}
      {type === 'select' ? (
        <div className="relative">
          <select
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            required={required}
            className={`${baseInputStyles} appearance-none cursor-pointer`}
          >
            <option value="" disabled className="bg-slate-900">Select option...</option>
            {options?.map((opt) => (
              <option key={opt} value={opt} className="bg-slate-900 text-white py-2">
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" size={16} />
        </div>
      ) : type === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          rows={rows || 3}
          className={baseInputStyles}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onWheel={handleWheel} // Stops scroll changing numbers
          required={required}
          min={type === 'number' ? "0" : undefined}
          step={type === 'number' ? "0.01" : undefined}
          className={baseInputStyles}
        />
      )}
    </div>
  );
};

// --- 2. Main Form Component ---
const TransactionForm = ({ onTransactionAdded, onCancel }) => {
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense', // Default to expense
    category: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = [
    'Food', 'Transport', 'Shopping', 'Bills', 'Entertainment',
    'Healthcare', 'Education', 'Travel', 'Groceries', 'Utilities', 'Other'
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Improved Validation
    const amountNum = parseFloat(formData.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }
    if (!formData.category) {
      setError('Please select a category');
      return;
    }
    
    setLoading(true);

    try {
      await transactionsAPI.create({
        ...formData,
        amount: amountNum,
        date: new Date(formData.date)
      });
      
      if (onTransactionAdded) onTransactionAdded();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Dark Backdrop */}
        <div 
          className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" 
          onClick={onCancel}
        />
        
        {/* Modal Content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="relative bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-white/5 bg-white/[0.02]">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg border border-white/10">
                <Plus className="text-purple-400" size={20} />
              </div>
              New Transaction
            </h2>
            <button
              onClick={onCancel}
              className="text-white/40 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="p-6">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-4 mb-6 p-1 bg-white/5 rounded-xl border border-white/5">
                {['expense', 'income'].map((t) => (
                  <label key={t} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value={t}
                      checked={formData.type === t}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div className={`
                      text-center py-2.5 rounded-lg font-semibold text-sm capitalize transition-all duration-300
                      ${formData.type === t 
                        ? (t === 'expense' ? 'bg-pink-500/20 text-pink-300 shadow-lg shadow-pink-500/10' : 'bg-emerald-500/20 text-emerald-300 shadow-lg shadow-emerald-500/10') 
                        : 'text-white/40 hover:text-white/60 hover:bg-white/5'}
                    `}>
                      {t}
                    </div>
                  </label>
                ))}
              </div>

              {/* Form Fields with Icons */}
              <div className="space-y-1">
                <FloatingLabelInput
                  label="Amount"
                  name="amount"
                  type="number"
                  icon={DollarSign}
                  value={formData.amount}
                  onChange={handleChange}
                  required
                />

                <FloatingLabelInput
                  label="Category"
                  name="category"
                  type="select"
                  icon={Tag}
                  value={formData.category}
                  onChange={handleChange}
                  options={categories}
                  required
                />

                <FloatingLabelInput
                  label="Date"
                  name="date"
                  type="date"
                  icon={Calendar}
                  value={formData.date}
                  onChange={handleChange}
                  required
                />

                <FloatingLabelInput
                  label="Note (Optional)"
                  name="description"
                  type="textarea"
                  icon={FileText}
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 mt-8 pt-6 border-t border-white/5">
                <button
                  type="button"
                  onClick={onCancel}
                  className="flex-1 py-3.5 px-4 rounded-xl font-semibold text-white/60 hover:text-white hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="flex-[2] bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Add Transaction</>
                  )}
                </motion.button>
              </div>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TransactionForm;