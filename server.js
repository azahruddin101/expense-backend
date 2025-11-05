import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Expense from './models/Expense.js';
import Contribution from './models/Contribution.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Expense Tracker API is running!' });
});

// Routes

// Get all expenses
app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching expenses', error: error.message });
  }
});

// Add new expense
app.post('/api/expenses', async (req, res) => {
  try {
    const { amount, reason, user, date } = req.body;
    
    const newExpense = new Expense({
      amount,
      reason,
      user,
      date: date || new Date()
    });

    const savedExpense = await newExpense.save();
    res.status(201).json(savedExpense);
  } catch (error) {
    res.status(400).json({ message: 'Error creating expense', error: error.message });
  }
});

// Clear all expenses
app.delete('/api/expenses/clear', async (req, res) => {
  try {
    await Expense.deleteMany({});
    res.json({ message: 'All expenses cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error clearing expenses', error: error.message });
  }
});

// Delete single expense
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const deletedExpense = await Expense.findByIdAndDelete(req.params.id);
    if (!deletedExpense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting expense', error: error.message });
  }
});

// Get summary
app.get('/api/expenses/summary', async (req, res) => {
  try {
    const expenses = await Expense.find();
    
    const summary = {
      Azhar: 0,
      Zaid: 0,
      Akash: 0,
      total: 0
    };

    expenses.forEach(expense => {
      summary[expense.user] += expense.amount;
      summary.total += expense.amount;
    });

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Error getting summary', error: error.message });
  }
});

// ===== CONTRIBUTION ROUTES =====

// Get all contributions
app.get('/api/contributions', async (req, res) => {
  try {
    const contributions = await Contribution.find().sort({ date: -1 });
    res.json(contributions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching contributions', error: error.message });
  }
});

// Add new contribution
app.post('/api/contributions', async (req, res) => {
  try {
    const { amount, user, date, note } = req.body;
    
    const newContribution = new Contribution({
      amount,
      user,
      date: date || new Date(),
      note
    });

    const savedContribution = await newContribution.save();
    res.status(201).json(savedContribution);
  } catch (error) {
    res.status(400).json({ message: 'Error creating contribution', error: error.message });
  }
});

// Delete single contribution
app.delete('/api/contributions/:id', async (req, res) => {
  try {
    const deletedContribution = await Contribution.findByIdAndDelete(req.params.id);
    if (!deletedContribution) {
      return res.status(404).json({ message: 'Contribution not found' });
    }
    res.json({ message: 'Contribution deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting contribution', error: error.message });
  }
});

// Clear all contributions
app.delete('/api/contributions/clear', async (req, res) => {
  try {
    await Contribution.deleteMany({});
    res.json({ message: 'All contributions cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error clearing contributions', error: error.message });
  }
});

// Get contributions summary
app.get('/api/contributions/summary', async (req, res) => {
  try {
    const contributions = await Contribution.find();
    
    const summary = {
      Azhar: 0,
      Zaid: 0,
      Akash: 0,
      total: 0
    };

    contributions.forEach(contribution => {
      summary[contribution.user] += contribution.amount;
      summary.total += contribution.amount;
    });

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Error getting contributions summary', error: error.message });
  }
});

// Get complete balance summary (contributions - expenses)
app.get('/api/balance', async (req, res) => {
  try {
    const expenses = await Expense.find();
    const contributions = await Contribution.find();
    
    const balance = {
      Azhar: { contributed: 0, spent: 0, balance: 0 },
      Zaid: { contributed: 0, spent: 0, balance: 0 },
      Akash: { contributed: 0, spent: 0, balance: 0 },
      totalContributed: 0,
      totalSpent: 0,
      totalBalance: 0
    };

    contributions.forEach(contribution => {
      balance[contribution.user].contributed += contribution.amount;
      balance.totalContributed += contribution.amount;
    });

    expenses.forEach(expense => {
      balance[expense.user].spent += expense.amount;
      balance.totalSpent += expense.amount;
    });

    // Calculate individual balances
    ['Azhar', 'Zaid', 'Akash'].forEach(user => {
      balance[user].balance = balance[user].contributed - balance[user].spent;
    });

    balance.totalBalance = balance.totalContributed - balance.totalSpent;

    res.json(balance);
  } catch (error) {
    res.status(500).json({ message: 'Error getting balance', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
