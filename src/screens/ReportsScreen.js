// src/screens/ReportsScreen.js
// Charts (Pie + Bar), category breakdown, expense search/filter

import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity,
  StatusBar, TextInput,
} from 'react-native';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PieChart, BarChart } from 'react-native-chart-kit';

import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import {
  getTotalByCategory, getMonthlyTotals, getShortMonthLabel,
  formatCurrency, isSameMonth, getCurrentMonthKey,
} from '../utils/helpers';
import { CATEGORIES } from '../utils/constants';
import ExpenseCard from '../components/ExpenseCard';

const SCREEN_WIDTH = Dimensions.get('window').width;

const ReportsScreen = ({ navigation }) => {
  const darkMode = useSelector((s) => s.ui.darkMode);
  const currency = useSelector((s) => s.ui.currency);
  const expenses = useSelector((s) => s.expenses.items);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('charts'); // 'charts' | 'list'

  const bg = darkMode ? COLORS.darkBackground : COLORS.background;
  const surface = darkMode ? COLORS.darkSurface : COLORS.white;
  const textColor = darkMode ? COLORS.darkTextPrimary : COLORS.textPrimary;
  const textSecondary = darkMode ? COLORS.darkTextSecondary : COLORS.textSecondary;

  // ── Current month expenses ─────────────────────────────────────────────────
  const currentMonthKey = getCurrentMonthKey();
  const thisMonthExpenses = useMemo(
    () => expenses.filter((e) => isSameMonth(e.date, currentMonthKey)),
    [expenses, currentMonthKey]
  );

  // ── Category breakdown for Pie Chart ─────────────────────────────────────
  const categoryTotals = useMemo(() => getTotalByCategory(thisMonthExpenses), [thisMonthExpenses]);

  const pieData = useMemo(() => {
    return Object.entries(categoryTotals)
      .filter(([, v]) => v > 0)
      .map(([name, population]) => ({
        name,
        population,
        color: COLORS.categories[name] || COLORS.categories.Other,
        legendFontColor: textColor,
        legendFontSize: 12,
      }));
  }, [categoryTotals, textColor]);

  // ── Monthly trend for Bar Chart ───────────────────────────────────────────
  const monthlyTotals = useMemo(() => getMonthlyTotals(expenses, 6), [expenses]);
  const barLabels = Object.keys(monthlyTotals).map(getShortMonthLabel);
  const barData = Object.values(monthlyTotals);

  // ── Filtered expense list ─────────────────────────────────────────────────
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchCat = selectedCategory === 'All' || e.category === selectedCategory;
      const matchSearch =
        !searchQuery ||
        e.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [expenses, selectedCategory, searchQuery]);

  const chartConfig = {
    backgroundColor: surface,
    backgroundGradientFrom: surface,
    backgroundGradientTo: surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(26, 86, 219, ${opacity})`,
    labelColor: () => textSecondary,
    style: { borderRadius: RADIUS.lg },
    propsForDots: { r: '4' },
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: COLORS.primary }]} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={[styles.container, { backgroundColor: bg }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reports</Text>
        </View>

        {/* Tab Switcher */}
        <View style={[styles.tabBar, { backgroundColor: surface }]}>
          {['charts', 'list'].map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab === 'charts' ? '📊 Charts' : '📋 All Expenses'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {activeTab === 'charts' ? (
            <>
              {/* PIE CHART */}
              {pieData.length > 0 ? (
                <View style={[styles.chartCard, { backgroundColor: surface }, SHADOWS.sm]}>
                  <Text style={[styles.chartTitle, { color: textColor }]}>Spending by Category</Text>
                  <Text style={[styles.chartSubtitle, { color: textSecondary }]}>This month</Text>
                  <PieChart
                    data={pieData}
                    width={SCREEN_WIDTH - SPACING.base * 2 - SPACING.base * 2}
                    height={180}
                    chartConfig={chartConfig}
                    accessor="population"
                    backgroundColor="transparent"
                    paddingLeft="8"
                    absolute={false}
                  />
                </View>
              ) : (
                <View style={[styles.emptyChart, { backgroundColor: surface }]}>
                  <Text style={styles.emptyIcon}>📊</Text>
                  <Text style={[styles.emptyText, { color: textSecondary }]}>No expenses this month</Text>
                </View>
              )}

              {/* BAR CHART */}
              <View style={[styles.chartCard, { backgroundColor: surface }, SHADOWS.sm]}>
                <Text style={[styles.chartTitle, { color: textColor }]}>6-Month Trend</Text>
                <Text style={[styles.chartSubtitle, { color: textSecondary }]}>Monthly spending</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <BarChart
                    data={{ labels: barLabels, datasets: [{ data: barData }] }}
                    width={Math.max(SCREEN_WIDTH - SPACING.base * 4, barLabels.length * 60)}
                    height={200}
                    chartConfig={chartConfig}
                    style={{ borderRadius: RADIUS.md }}
                    fromZero
                    showValuesOnTopOfBars
                  />
                </ScrollView>
              </View>

              {/* CATEGORY BREAKDOWN TABLE */}
              <View style={[styles.chartCard, { backgroundColor: surface }, SHADOWS.sm]}>
                <Text style={[styles.chartTitle, { color: textColor }]}>Category Breakdown</Text>
                {Object.entries(categoryTotals)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, total]) => {
                    const catColor = COLORS.categories[cat] || COLORS.categories.Other;
                    const catMeta = CATEGORIES.find((c) => c.label === cat);
                    return (
                      <View key={cat} style={styles.breakdownRow}>
                        <View style={[styles.breakdownDot, { backgroundColor: catColor }]} />
                        <Text style={[styles.breakdownCat, { color: textColor }]}>
                          {catMeta?.icon} {cat}
                        </Text>
                        <Text style={[styles.breakdownAmount, { color: catColor }]}>
                          {formatCurrency(total, currency)}
                        </Text>
                      </View>
                    );
                  })}
                {Object.keys(categoryTotals).length === 0 && (
                  <Text style={[styles.emptyText, { color: textSecondary }]}>No data yet</Text>
                )}
              </View>
            </>
          ) : (
            <>
              {/* SEARCH */}
              <View style={[styles.searchBar, { backgroundColor: surface }]}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                  placeholder="Search expenses..."
                  placeholderTextColor={COLORS.textTertiary}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  style={[styles.searchInput, { color: textColor }]}
                />
              </View>

              {/* CATEGORY FILTER */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
                {['All', ...CATEGORIES.map((c) => c.label)].map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    style={[
                      styles.filterChip,
                      selectedCategory === cat && { backgroundColor: COLORS.primary },
                      selectedCategory !== cat && { backgroundColor: surface },
                    ]}
                  >
                    <Text style={[
                      styles.filterChipText,
                      { color: selectedCategory === cat ? COLORS.white : textSecondary },
                    ]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* EXPENSE LIST */}
              {filteredExpenses.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>🔍</Text>
                  <Text style={[styles.emptyText, { color: textSecondary }]}>No expenses found</Text>
                </View>
              ) : (
                filteredExpenses.map((expense) => (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    onPress={() => navigation.navigate('AddExpense', { expense })}
                  />
                ))
              )}
            </>
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  tabBar: {
    flexDirection: 'row',
    margin: SPACING.base,
    borderRadius: RADIUS.md,
    padding: 4,
    ...SHADOWS.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  activeTab: { backgroundColor: COLORS.primary },
  tabText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold, color: COLORS.textSecondary },
  activeTabText: { color: COLORS.white },
  content: { paddingHorizontal: SPACING.base, paddingBottom: SPACING.xl },
  chartCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    overflow: 'hidden',
  },
  chartTitle: { fontSize: FONTS.sizes.base, fontWeight: FONTS.weights.bold, marginBottom: 2 },
  chartSubtitle: { fontSize: FONTS.sizes.sm, marginBottom: SPACING.sm },
  emptyChart: {
    borderRadius: RADIUS.lg,
    padding: SPACING.xxxl,
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  emptyIcon: { fontSize: 40, marginBottom: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.md, textAlign: 'center' },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  breakdownDot: { width: 10, height: 10, borderRadius: RADIUS.full, marginRight: SPACING.sm },
  breakdownCat: { flex: 1, fontSize: FONTS.sizes.md },
  breakdownAmount: { fontSize: FONTS.sizes.base, fontWeight: FONTS.weights.bold },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.sm,
  },
  searchIcon: { fontSize: 16, marginRight: SPACING.sm },
  searchInput: { flex: 1, paddingVertical: SPACING.sm, fontSize: FONTS.sizes.base },
  filterRow: { marginBottom: SPACING.sm },
  filterChip: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
    ...SHADOWS.sm,
  },
  filterChipText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium },
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xxxl },
});

export default ReportsScreen;
