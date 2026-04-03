// src/components/BudgetProgressBar.js
// Visual progress bar for budget tracking with animated fill

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/theme';
import { formatCurrency, getBudgetStatus } from '../utils/helpers';

const BudgetProgressBar = ({ spent, budget }) => {
  const darkMode = useSelector((s) => s.ui.darkMode);
  const currency = useSelector((s) => s.ui.currency);
  const anim = useRef(new Animated.Value(0)).current;

  const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const status = getBudgetStatus(percentage);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: percentage,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  const widthInterpolated = anim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.container, darkMode && styles.containerDark]}>
      {/* Header row */}
      <View style={styles.header}>
        <Text style={[styles.title, darkMode && styles.textDark]}>Monthly Budget</Text>
        <View style={[styles.badge, { backgroundColor: status.color + '22' }]}>
          <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      {/* Amounts */}
      <View style={styles.amountRow}>
        <Text style={[styles.spentText, { color: status.color }]}>
          {formatCurrency(spent, currency)}
        </Text>
        <Text style={[styles.budgetText, darkMode && styles.textDark]}>
          / {formatCurrency(budget, currency)}
        </Text>
      </View>

      {/* Progress track */}
      <View style={[styles.track, darkMode && styles.trackDark]}>
        <Animated.View
          style={[
            styles.fill,
            { width: widthInterpolated, backgroundColor: status.color },
          ]}
        />
      </View>

      {/* Percentage */}
      <Text style={[styles.percentText, darkMode && styles.textSecondaryDark]}>
        {Math.round(percentage)}% used · {formatCurrency(Math.max(budget - spent, 0), currency)} remaining
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.base,
  },
  containerDark: { backgroundColor: COLORS.darkSurface },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  title: { fontSize: FONTS.sizes.base, fontWeight: FONTS.weights.semibold, color: COLORS.textPrimary },
  textDark: { color: COLORS.darkTextPrimary },
  textSecondaryDark: { color: COLORS.darkTextSecondary },
  badge: { borderRadius: RADIUS.full, paddingHorizontal: SPACING.sm, paddingVertical: 2 },
  badgeText: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.semibold },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: SPACING.sm, gap: 4 },
  spentText: { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold },
  budgetText: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  track: {
    height: 10,
    backgroundColor: COLORS.divider,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  trackDark: { backgroundColor: COLORS.darkBorder },
  fill: { height: '100%', borderRadius: RADIUS.full },
  percentText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
});

export default BudgetProgressBar;
