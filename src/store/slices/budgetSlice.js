// src/store/slices/budgetSlice.js
import { createSlice } from '@reduxjs/toolkit';
import { getCurrentMonthKey } from '../../utils/helpers';
import { DEFAULT_BUDGET } from '../../utils/constants';

const initialState = {
  monthlyBudget: DEFAULT_BUDGET,   // Total budget for the current month
  currentMonthKey: getCurrentMonthKey(),
};

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    setMonthlyBudget(state, action) {
      state.monthlyBudget = action.payload;
    },
    setCurrentMonth(state, action) {
      state.currentMonthKey = action.payload;
    },
  },
});

export const { setMonthlyBudget, setCurrentMonth } = budgetSlice.actions;
export default budgetSlice.reducer;
