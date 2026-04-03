// src/store/slices/authSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,           // { uid, email, displayName }
  isLoading: true,      // true while checking auth state on app start
  error: null,
  budget: 2000,
  currency: 'USD',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    clearUser(state) {
      state.user = null;
      state.isLoading = false;
      state.error = null;
    },
    setAuthLoading(state, action) {
      state.isLoading = action.payload;
    },
    setAuthError(state, action) {
      state.error = action.payload;
      state.isLoading = false;
    },
    setBudgetFromProfile(state, action) {
      state.budget = action.payload.budget ?? state.budget;
      state.currency = action.payload.currency ?? state.currency;
    },
  },
});

export const { setUser, clearUser, setAuthLoading, setAuthError, setBudgetFromProfile } =
  authSlice.actions;
export default authSlice.reducer;
