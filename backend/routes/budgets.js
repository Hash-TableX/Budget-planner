const express = require('express');
const router = express.Router();
const Budget = require('../models/Budget');
const { authenticate } = require('../middleware/auth');

// GET all budgets for authenticated user
router.get('/', authenticate, async (req, res) => {
  try {
    const budgets = await Budget.find({ userId: req.user.id })
      .sort({ month: -1, category: 1 });
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single budget by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!budget) {
      return res.status(404).json({ error: 'Budget not found' });
    }
    
    res.json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new budget
router.post('/', authenticate, async (req, res) => {
  try {
    const budget = new Budget({
      ...req.body,
      userId: req.user.id
    });
    const savedBudget = await budget.save();
    res.status(201).json(savedBudget);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        error: 'Budget already exists for this category and month' 
      });
    }
    res.status(400).json({ error: error.message });
  }
});

// PUT update budget
router.put('/:id', authenticate, async (req, res) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!budget) {
      return res.status(404).json({ error: 'Budget not found' });
    }
    
    res.json(budget);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE budget
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!budget) {
      return res.status(404).json({ error: 'Budget not found' });
    }
    
    res.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

