// src/components/ExpenseCard.js
// Tappable card for displaying a single expense in a list

import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { formatCurrency, formatDateShort } from '../utils/helpers';
import { CATEGORY_LABELS } from '../utils/constants';

const ExpenseCard = ({ expense, onPress, onLongPress }) => {
  const darkMode = useSelector((s) => s.ui.darkMode);
  const currency = useSelector((s) => s.ui.currency);
  const scale = useRef(new Animated.Value(1)).current;

  const cat = CATEGORY_LABELS[expense.category] || CATEGORY_LABELS['Other'];
  const catColor = COLORS.categories[expense.category] || COLORS.categories.Other;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={0.95}
        style={[styles.card, darkMode && styles.cardDark, SHADOWS.sm]}
      >
        {/* Category Icon */}
        <View style={[styles.iconContainer, { backgroundColor: catColor + '22' }]}>
          <Text style={styles.icon}>{cat?.icon ?? '💼'}</Text>
        </View>

        {/* Details */}
        <View style={styles.info}>
          <Text style={[styles.category, darkMode && styles.textDark]}>{expense.category}</Text>
          {expense.notes ? (
            <Text style={[styles.notes, darkMode && styles.notesDark]} numberOfLines={1}>
              {expense.notes}
            </Text>
          ) : null}
          <Text style={styles.date}>{formatDateShort(expense.date)}</Text>
        </View>

        {/* Amount */}
        <View style={styles.amountContainer}>
          <Text style={[styles.amount, { color: catColor }]}>
            -{formatCurrency(expense.amount, currency)}
          </Text>
          {expense.syncStatus === 'pending' && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>⏳</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  cardDark: { backgroundColor: COLORS.darkSurface },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 22 },
  info: { flex: 1 },
  category: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.textPrimary,
  },
  textDark: { color: COLORS.darkTextPrimary },
  notes: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  notesDark: { color: COLORS.darkTextSecondary },
  date: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary, marginTop: 4 },
  amountContainer: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: FONTS.sizes.base, fontWeight: FONTS.weights.bold },
  pendingBadge: { alignSelf: 'flex-end' },
  pendingText: { fontSize: 10 },
});

export default ExpenseCard;
