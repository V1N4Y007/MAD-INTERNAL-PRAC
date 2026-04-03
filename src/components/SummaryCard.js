// src/components/SummaryCard.js
// Small stat card for Dashboard: Total Spent, Remaining Budget, Top Category

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';

const SummaryCard = ({ title, value, subtitle, icon, color = COLORS.primary, style }) => {
  const darkMode = useSelector((s) => s.ui.darkMode);

  return (
    <View style={[styles.card, darkMode && styles.cardDark, SHADOWS.sm, style]}>
      <View style={[styles.iconWrapper, { backgroundColor: color + '18' }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={[styles.title, darkMode && styles.titleDark]}>{title}</Text>
      <Text style={[styles.value, { color }, darkMode && styles.valueDark]}>{value}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, darkMode && styles.subtitleDark]}>{subtitle}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    minWidth: 100,
    ...SHADOWS.sm,
  },
  cardDark: { backgroundColor: COLORS.darkSurface },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  icon: { fontSize: 20 },
  title: {
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  titleDark: { color: COLORS.darkTextSecondary },
  value: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.textPrimary,
  },
  valueDark: { /* color override from prop */ },
  subtitle: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  subtitleDark: { color: COLORS.darkTextSecondary },
});

export default SummaryCard;
