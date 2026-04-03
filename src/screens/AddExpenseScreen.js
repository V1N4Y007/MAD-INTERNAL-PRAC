// src/screens/AddExpenseScreen.js
// Add or Edit an expense with full form validation + local save + cloud sync

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, StatusBar,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  addExpense as addExpenseAction,
  updateExpense as updateExpenseAction,
  removeExpense,
} from '../store/slices/expensesSlice';
import { insertExpense, updateExpense, deleteExpense } from '../services/database';
import { syncToCloud } from '../services/syncManager';
import { validateExpense, generateId, formatCurrency } from '../utils/helpers';
import { CATEGORIES, SYNC_STATUS } from '../utils/constants';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';

const AddExpenseScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const darkMode = useSelector((s) => s.ui.darkMode);
  const currency = useSelector((s) => s.ui.currency);
  const user = useSelector((s) => s.auth.user);

  const editingExpense = route.params?.expense ?? null;
  const isEditing = !!editingExpense;

  const [form, setForm] = useState({
    amount: editingExpense ? String(editingExpense.amount) : '',
    category: editingExpense?.category ?? 'Food',
    date: editingExpense?.date ?? new Date().toISOString().split('T')[0],
    notes: editingExpense?.notes ?? '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const bg = darkMode ? COLORS.darkBackground : COLORS.background;
  const surface = darkMode ? COLORS.darkSurface : COLORS.white;
  const textColor = darkMode ? COLORS.darkTextPrimary : COLORS.textPrimary;

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  // ── Save / Update ──────────────────────────────────────────────────────────
  const handleSave = async () => {
    const validationErrors = validateExpense(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);

    try {
      if (isEditing) {
        const updated = {
          ...editingExpense,
          ...form,
          amount: parseFloat(form.amount),
          syncStatus: SYNC_STATUS.PENDING,
        };
        await updateExpense(editingExpense.id, updated);
        dispatch(updateExpenseAction(updated));
      } else {
        const newExpense = {
          id: generateId(),
          amount: parseFloat(form.amount),
          category: form.category,
          date: form.date,
          notes: form.notes,
          syncStatus: SYNC_STATUS.PENDING,
          createdAt: new Date().toISOString(),
        };
        await insertExpense(newExpense);
        dispatch(addExpenseAction(newExpense));
      }

      // Try immediate cloud sync (non-blocking)
      if (user?.uid) syncToCloud(user.uid).catch(() => {});

      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'Failed to save expense. Please try again.');
      console.error('[AddExpense] Save error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = () => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          setDeleting(true);
          try {
            await deleteExpense(editingExpense.id);
            dispatch(removeExpense(editingExpense.id));
            navigation.goBack();
          } catch (err) {
            Alert.alert('Error', 'Failed to delete expense.');
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: COLORS.primary }]} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.flex, { backgroundColor: bg }]}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{isEditing ? 'Edit Expense' : 'Add Expense'}</Text>
          {isEditing ? (
            <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn} disabled={deleting}>
              <Text style={styles.deleteIcon}>🗑️</Text>
            </TouchableOpacity>
          ) : <View style={{ width: 40 }} />}
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {/* Amount input */}
          <View style={[styles.amountCard, { backgroundColor: surface }, SHADOWS.md]}>
            <Text style={[styles.amountLabel, darkMode && { color: COLORS.darkTextSecondary }]}>
              Amount ({currency})
            </Text>
            <AppInput
              value={form.amount}
              onChangeText={(v) => update('amount', v)}
              placeholder="0.00"
              keyboardType="decimal-pad"
              error={errors.amount}
              inputStyle={styles.amountInput}
            />
          </View>

          {/* Category picker */}
          <View style={[styles.section, { backgroundColor: surface }, SHADOWS.sm]}>
            <Text style={[styles.sectionLabel, darkMode && { color: COLORS.darkTextSecondary }]}>
              Category
            </Text>
            {errors.category && (
              <Text style={styles.errorText}>{errors.category}</Text>
            )}
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => {
                const isSelected = form.category === cat.label;
                const catColor = COLORS.categories[cat.label] || COLORS.categories.Other;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => update('category', cat.label)}
                    style={[
                      styles.catChip,
                      isSelected && { backgroundColor: catColor, borderColor: catColor },
                      !isSelected && (darkMode ? styles.catChipDark : styles.catChipLight),
                    ]}
                  >
                    <Text style={styles.catIcon}>{cat.icon}</Text>
                    <Text style={[
                      styles.catLabel,
                      isSelected && { color: COLORS.white },
                      !isSelected && { color: darkMode ? COLORS.darkTextPrimary : COLORS.textPrimary },
                    ]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Date */}
          <View style={[styles.section, { backgroundColor: surface }, SHADOWS.sm]}>
            <AppInput
              label="Date (YYYY-MM-DD)"
              value={form.date}
              onChangeText={(v) => update('date', v)}
              placeholder="2024-01-15"
              keyboardType="numbers-and-punctuation"
              error={errors.date}
            />
          </View>

          {/* Notes */}
          <View style={[styles.section, { backgroundColor: surface }, SHADOWS.sm]}>
            <AppInput
              label="Notes (Optional)"
              value={form.notes}
              onChangeText={(v) => update('notes', v)}
              placeholder="Add a note..."
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Save Button */}
          <AppButton
            title={isEditing ? 'Update Expense' : 'Add Expense'}
            onPress={handleSave}
            loading={loading}
            style={styles.saveBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.base,
    backgroundColor: COLORS.primary,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  backIcon: { fontSize: 20, color: COLORS.white, fontWeight: FONTS.weights.bold },
  headerTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.white },
  deleteBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  deleteIcon: { fontSize: 22 },
  content: { padding: SPACING.base, gap: SPACING.base },
  amountCard: { borderRadius: RADIUS.lg, padding: SPACING.base },
  amountLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  amountInput: { fontSize: FONTS.sizes.xxxl, fontWeight: FONTS.weights.bold },
  section: { borderRadius: RADIUS.lg, padding: SPACING.base },
  sectionLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.sm,
  },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
  },
  catChipLight: { borderColor: COLORS.border, backgroundColor: COLORS.divider },
  catChipDark: { borderColor: COLORS.darkBorder, backgroundColor: COLORS.darkBackground },
  catIcon: { fontSize: 16 },
  catLabel: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium },
  saveBtn: { width: '100%', marginTop: SPACING.sm, marginBottom: SPACING.xl },
  errorText: { fontSize: FONTS.sizes.sm, color: COLORS.danger, marginBottom: SPACING.sm },
});

export default AddExpenseScreen;
