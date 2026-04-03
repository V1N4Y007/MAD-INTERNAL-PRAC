// src/screens/HomeScreen.js
// Main dashboard: budget progress, summary cards, recent expenses

import React, { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, StatusBar, FlatList,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { setExpenses, setExpensesLoading, setExpensesSyncing } from '../store/slices/expensesSlice';
import { setMonthlyBudget } from '../store/slices/budgetSlice';
import { getAllExpenses, getBudget } from '../services/database';
import { fullSync } from '../services/syncManager';
import { sendBudgetAlert } from '../services/notifications';
import {
  formatCurrency, getTotalByCategory, getCurrentMonthKey, isSameMonth, getBudgetPercentage,
} from '../utils/helpers';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/theme';
import BudgetProgressBar from '../components/BudgetProgressBar';
import SummaryCard from '../components/SummaryCard';
import ExpenseCard from '../components/ExpenseCard';

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const darkMode = useSelector((s) => s.ui.darkMode);
  const currency = useSelector((s) => s.ui.currency);
  const user = useSelector((s) => s.auth.user);
  const { items: expenses, isSyncing } = useSelector((s) => s.expenses);
  const { monthlyBudget, currentMonthKey } = useSelector((s) => s.budget);

  const bg = darkMode ? COLORS.darkBackground : COLORS.background;
  const textColor = darkMode ? COLORS.darkTextPrimary : COLORS.textPrimary;

  // ── Load data ──────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    dispatch(setExpensesLoading(true));
    try {
      const localExpenses = await getAllExpenses();
      dispatch(setExpenses(localExpenses));
      const budget = await getBudget(currentMonthKey);
      if (budget !== null) dispatch(setMonthlyBudget(budget));
    } catch (e) {
      console.error('[Home] Load error:', e);
    }
  }, [currentMonthKey]);

  const handleSync = useCallback(async () => {
    if (!user?.uid) return;
    dispatch(setExpensesSyncing(true));
    try {
      await fullSync(user.uid);
      const refreshed = await getAllExpenses();
      dispatch(setExpenses(refreshed));
    } finally {
      dispatch(setExpensesSyncing(false));
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  useEffect(() => {
    handleSync();
  }, []);

  // ── Derived data ───────────────────────────────────────────────────────────
  const currentMonthExpenses = expenses.filter((e) => isSameMonth(e.date, currentMonthKey));
  const totalSpent = currentMonthExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const remaining = Math.max(monthlyBudget - totalSpent, 0);
  const categoryTotals = getTotalByCategory(currentMonthExpenses);
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  // Budget alert trigger
  useEffect(() => {
    const pct = getBudgetPercentage(totalSpent, monthlyBudget);
    if (pct >= 100) sendBudgetAlert('exceeded', pct).catch(() => {});
    else if (pct >= 80) sendBudgetAlert('warning', pct).catch(() => {});
  }, [totalSpent, monthlyBudget]);

  const recentExpenses = expenses.slice(0, 5);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: COLORS.primary }]} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={[styles.container, { backgroundColor: bg }]}>
        {/* TOP HEADER */}
        <View style={styles.topHeader}>
          <View>
            <Text style={styles.greeting}>Good {getTimeOfDay()},</Text>
            <Text style={styles.userName}>{user?.displayName?.split(' ')[0] ?? 'User'} 👋</Text>
          </View>
          <TouchableOpacity
            style={styles.syncBtn}
            onPress={handleSync}
            disabled={isSyncing}
          >
            <Text style={styles.syncIcon}>{isSyncing ? '🔄' : '☁️'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={isSyncing} onRefresh={handleSync} tintColor={COLORS.primary} />
          }
        >
          {/* BUDGET CARD */}
          <View style={[styles.budgetSection, COLORS.white]}>
            <BudgetProgressBar spent={totalSpent} budget={monthlyBudget} />
          </View>

          {/* SUMMARY CARDS ROW */}
          <View style={styles.summaryRow}>
            <SummaryCard
              title="Spent"
              value={formatCurrency(totalSpent, currency)}
              icon="📉"
              color={COLORS.danger}
              style={{ marginRight: SPACING.sm }}
            />
            <SummaryCard
              title="Remaining"
              value={formatCurrency(remaining, currency)}
              icon="✅"
              color={COLORS.success}
              style={{ marginRight: SPACING.sm }}
            />
            <SummaryCard
              title="Top"
              value={topCategory ? topCategory[0] : '—'}
              icon={topCategory ? (require('../utils/constants').CATEGORY_LABELS[topCategory[0]]?.icon ?? '💼') : '💼'}
              color={COLORS.primary}
            />
          </View>

          {/* RECENT TRANSACTIONS */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Reports')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {recentExpenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🧾</Text>
              <Text style={[styles.emptyTitle, { color: textColor }]}>No expenses yet</Text>
              <Text style={styles.emptySubtitle}>Tap + to add your first expense</Text>
            </View>
          ) : (
            recentExpenses.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                onPress={() => navigation.navigate('AddExpense', { expense })}
              />
            ))
          )}

          <View style={{ height: 20 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const getTimeOfDay = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base,
    paddingBottom: SPACING.xl,
  },
  greeting: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.7)' },
  userName: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.white },
  syncBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncIcon: { fontSize: 20 },
  scrollContent: { padding: SPACING.base, paddingTop: SPACING.base },
  budgetSection: { marginBottom: SPACING.base },
  summaryRow: { flexDirection: 'row', marginBottom: SPACING.base },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold },
  seeAll: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: FONTS.weights.semibold },
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xxxl },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.base },
  emptyTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.semibold, marginBottom: SPACING.sm },
  emptySubtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
});

export default HomeScreen;
