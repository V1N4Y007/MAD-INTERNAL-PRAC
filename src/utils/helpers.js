// src/utils/helpers.js
// Utility functions for formatting, validation, and calculations

import { COLORS } from './theme';

// ─── Currency ────────────────────────────────────────────────────────────────
export const formatCurrency = (amount, currency = 'USD') => {
  if (isNaN(amount)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
};

// ─── Date ─────────────────────────────────────────────────────────────────────
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const formatDateShort = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const getMonthYear = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export const getCurrentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const getMonthKey = (dateString) => {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

export const isSameMonth = (dateString, monthKey) => {
  return getMonthKey(dateString) === monthKey;
};

// ─── Calculations ─────────────────────────────────────────────────────────────
export const getTotalByCategory = (expenses) => {
  return expenses.reduce((acc, expense) => {
    const cat = expense.category || 'Other';
    acc[cat] = (acc[cat] || 0) + Number(expense.amount);
    return acc;
  }, {});
};

export const getMonthlyTotals = (expenses, monthsBack = 6) => {
  const totals = {};
  const now = new Date();

  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    totals[key] = 0;
  }

  expenses.forEach((e) => {
    const key = getMonthKey(e.date);
    if (key in totals) {
      totals[key] += Number(e.amount);
    }
  });

  return totals;
};

export const getBudgetPercentage = (spent, budget) => {
  if (!budget || budget === 0) return 0;
  return Math.min((spent / budget) * 100, 100);
};

export const getBudgetStatus = (percentage) => {
  if (percentage >= 100) return { color: COLORS.danger, label: 'Exceeded' };
  if (percentage >= 80) return { color: COLORS.warning, label: 'Warning' };
  return { color: COLORS.success, label: 'On Track' };
};

// ─── Validation ───────────────────────────────────────────────────────────────
export const validateExpense = ({ amount, category, date }) => {
  const errors = {};
  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    errors.amount = 'Please enter a valid amount greater than 0';
  }
  if (!category) {
    errors.category = 'Please select a category';
  }
  if (!date) {
    errors.date = 'Please select a date';
  }
  return errors;
};

export const validateAuth = ({ email, password, name, isSignup }) => {
  const errors = {};
  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    errors.email = 'Please enter a valid email address';
  }
  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }
  if (isSignup && (!name || name.trim().length < 2)) {
    errors.name = 'Please enter your full name';
  }
  return errors;
};

// ─── IDs ──────────────────────────────────────────────────────────────────────
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

// ─── Month label helper ───────────────────────────────────────────────────────
export const getShortMonthLabel = (monthKey) => {
  const [year, month] = monthKey.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short' });
};
