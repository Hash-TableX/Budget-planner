import { useState } from 'react';
import { motion } from 'framer-motion';
import { authAPI } from '../services/api';
// Import icons for better UX
import { Mail, Lock, LogIn } from 'lucide-react';

// --- 1. MOVED OUTSIDE: Defines input component once ---
const FloatingLabelInput = ({ 
  label, name, type = 'text', value, onChange, 
  required = false, icon: Icon 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value !== '' && value !== null && String(value).trim() !== '';
  const shouldFloat = isFocused || hasValue;
  
  return (
    <div className="relative mb-5 group">
      {/* Icon */}
      <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isFocused ? 'text-purple-400' : 'text-white/30'}`}>
        {Icon ? <Icon size={18} /> : null}
      </div>

      {/* Label */}
      <label
        htmlFor={name}
        className={`absolute left-11 transition-all duration-200 pointer-events-none ${
          shouldFloat
            ? 'top-2 text-xs text-purple-400 font-bold uppercase tracking-wider'
            : 'top-1/2 -translate-y-1/2 text-white/50 text-base'
        }`}
        style={{ zIndex: 1 }}
      >
        {label}
      </label>
      
      {/* Input */}
      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        required={required}
        className={`
          w-full bg-slate-900/50 backdrop-blur-sm border-2 rounded-xl text-white 
          outline-none transition-all duration-200 pl-11 pr-4
          ${isFocused 
            ? 'border-purple-500 shadow-lg shadow-purple-500/20' 
            : 'border-white/10 hover:border-white/20'}
          ${shouldFloat ? 'pt-7 pb-2' : 'py-3.5'}
        `}
      />
    </div>
  );
};

// --- 2. Main Login Component ---
const Login = ({ onLogin, onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(formData);
      onLogin(response.data.user, response.data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-slate-800/50 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl p-8 w-full max-w-md relative overflow-hidden"
    >
      {/* Decoratve Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50" />

      <h2 className="text-3xl font-bold text-white mb-2 text-center tracking-tight">Welcome Back</h2>
      <p className="text-white/40 text-center mb-8 text-sm">Enter your credentials to access your finance dashboard.</p>
      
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
        <FloatingLabelInput
          label="Email Address"
          name="email"
          type="email"
          icon={Mail}
          value={formData.email}
          onChange={handleChange}
          required
        />

        <FloatingLabelInput
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          value={formData.password}
          onChange={handleChange}
          required
        />

        <div className="mt-8">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn size={20} />
                Sign In
              </>
            )}
          </motion.button>
        </div>
      </form>

      <div className="mt-8 pt-6 border-t border-white/5 text-center">
        <p className="text-white/50 text-sm">
          Don't have an account?{' '}
          <button
            onClick={onSwitchToRegister}
            className="text-purple-400 hover:text-purple-300 font-semibold transition-colors ml-1"
          >
            Create Account
          </button>
        </p>
      </div>
    </motion.div>
  );
};

export default Login;