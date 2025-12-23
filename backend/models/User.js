const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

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
  profession: {
    type: String,
    required: [true, 'Profession is required'],
    trim: true
  },
  monthlyIncome: {
    type: Number,
    default: 0,
    min: 0
  },
  // Financial Configuration
  budgetCycleDate: {
    type: Number,
    default: 1,
    min: 1,
    max: 31
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'INR', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']
  },
  savingsGoal: {
    type: Number,
    default: 20,
    min: 0,
    max: 100
  },
  // Personal Details
  avatar: {
    type: String,
    default: ''
  },
  displayName: {
    type: String,
    trim: true
  },
  // Application Preferences
  theme: {
    type: String,
    default: 'light',
    enum: ['light', 'dark']
  },
  notifications: {
    budgetAlert: {
      type: Boolean,
      default: true
    },
    weeklySummary: {
      type: Boolean,
      default: false
    },
    dailyReminder: {
      type: Boolean,
      default: false
    }
  },
  // Security
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },
  twoFactorSecret: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

module.exports = mongoose.model('User', userSchema);

