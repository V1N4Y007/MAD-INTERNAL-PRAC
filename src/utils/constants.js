// src/utils/constants.js
// App-wide constants

export const CATEGORIES = [
  { id: 'food', label: 'Food', icon: '🍔' },
  { id: 'travel', label: 'Travel', icon: '✈️' },
  { id: 'bills', label: 'Bills', icon: '🧾' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️' },
  { id: 'health', label: 'Health', icon: '🏥' },
  { id: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { id: 'education', label: 'Education', icon: '📚' },
  { id: 'other', label: 'Other', icon: '💼' },
];

export const CATEGORY_LABELS = CATEGORIES.reduce((acc, c) => {
  acc[c.label] = c;
  return acc;
}, {});

export const DEFAULT_CURRENCY = 'USD';
export const DEFAULT_BUDGET = 2000; // Default monthly budget in USD

export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Async storage keys
export const STORAGE_KEYS = {
  USER: '@fintrack_user',
  THEME: '@fintrack_theme',
};

// Budget alert thresholds
export const BUDGET_ALERT_WARNING = 80; // 80%
export const BUDGET_ALERT_EXCEEDED = 100; // 100%

// Sync status constants
export const SYNC_STATUS = {
  PENDING: 'pending',
  SYNCED: 'synced',
  FAILED: 'failed',
};
