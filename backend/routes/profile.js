const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const { authenticate } = require('../middleware/auth');

// Get user profile
router.get('/', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -twoFactorSecret');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update profile
router.put('/', authenticate, async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'displayName',
      'profession',
      'monthlyIncome',
      'budgetCycleDate',
      'currency',
      'savingsGoal',
      'avatar',
      'theme',
      'notifications'
    ];

    const updateData = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        // Ensure proper type conversion for numeric fields
        if (field === 'monthlyIncome' || field === 'savingsGoal' || field === 'budgetCycleDate') {
          const numValue = Number(req.body[field]);
          if (!isNaN(numValue)) {
            updateData[field] = numValue;
          }
        } else {
          updateData[field] = req.body[field];
        }
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password -twoFactorSecret');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Profile update error:', error);
    // Extract validation errors if they exist
    let errorMessage = error.message || 'Failed to update profile';
    if (error.errors) {
      const validationErrors = Object.values(error.errors).map(err => err.message).join(', ');
      errorMessage = validationErrors || errorMessage;
    }
    res.status(400).json({ error: errorMessage });
  }
});

// Change password
router.put('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Toggle 2FA
router.put('/toggle-2fa', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.twoFactorEnabled = !user.twoFactorEnabled;
    await user.save();

    res.json({ 
      twoFactorEnabled: user.twoFactorEnabled,
      message: user.twoFactorEnabled ? '2FA enabled' : '2FA disabled'
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Export data
router.get('/export', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const transactions = await Transaction.find({ userId }).sort({ date: -1 });
    const budgets = await Budget.find({ userId });
    const user = await User.findById(userId).select('-password -twoFactorSecret');

    const exportData = {
      user: {
        name: user.name,
        email: user.email,
        profession: user.profession,
        monthlyIncome: user.monthlyIncome,
        currency: user.currency
      },
      transactions,
      budgets,
      exportedAt: new Date().toISOString()
    };

    res.json(exportData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reset data (clear transactions and budgets)
router.delete('/reset-data', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    await Transaction.deleteMany({ userId });
    await Budget.deleteMany({ userId });

    res.json({ message: 'All transactions and budgets have been deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete account
router.delete('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    // Delete all user data
    await Transaction.deleteMany({ userId });
    await Budget.deleteMany({ userId });
    await User.findByIdAndDelete(userId);

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

