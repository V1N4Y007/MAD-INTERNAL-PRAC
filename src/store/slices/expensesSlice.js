// src/store/slices/expensesSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],          // All expense objects
  isLoading: false,
  isSyncing: false,
  error: null,
  filter: {
    category: 'All',
    month: null,      // null = current month
    searchQuery: '',
  },
};

const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setExpenses(state, action) {
      state.items = action.payload;
      state.isLoading = false;
    },
    addExpense(state, action) {
      state.items.unshift(action.payload); // prepend (newest first)
    },
    updateExpense(state, action) {
      const idx = state.items.findIndex((e) => e.id === action.payload.id);
      if (idx !== -1) state.items[idx] = { ...state.items[idx], ...action.payload };
    },
    removeExpense(state, action) {
      state.items = state.items.filter((e) => e.id !== action.payload);
    },
    setExpensesLoading(state, action) {
      state.isLoading = action.payload;
    },
    setExpensesSyncing(state, action) {
      state.isSyncing = action.payload;
    },
    setExpensesError(state, action) {
      state.error = action.payload;
      state.isLoading = false;
    },
    setFilter(state, action) {
      state.filter = { ...state.filter, ...action.payload };
    },
    clearFilter(state) {
      state.filter = { category: 'All', month: null, searchQuery: '' };
    },
  },
});

export const {
  setExpenses,
  addExpense,
  updateExpense,
  removeExpense,
  setExpensesLoading,
  setExpensesSyncing,
  setExpensesError,
  setFilter,
  clearFilter,
} = expensesSlice.actions;
export default expensesSlice.reducer;
