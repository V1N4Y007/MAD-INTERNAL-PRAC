// src/screens/SettingsScreen.js
// User profile, budget setting, dark mode toggle, notifications, PDF export

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity,
  Alert, StatusBar, TextInput, ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { toggleDarkMode } from '../store/slices/uiSlice';
import { setMonthlyBudget } from '../store/slices/budgetSlice';
import { clearUser } from '../store/slices/authSlice';
import { setExpenses } from '../store/slices/expensesSlice';
import { logOutUser, updateUserProfile } from '../services/firebase';
import { setBudget } from '../services/database';
import { scheduleDailyReminder, cancelAllNotifications } from '../services/notifications';
import { formatCurrency, getCurrentMonthKey } from '../utils/helpers';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import AppButton from '../components/AppButton';

const SettingsScreen = () => {
  const dispatch = useDispatch();
  const darkMode = useSelector((s) => s.ui.darkMode);
  const currency = useSelector((s) => s.ui.currency);
  const user = useSelector((s) => s.auth.user);
  const { monthlyBudget } = useSelector((s) => s.budget);
  const expenses = useSelector((s) => s.expenses.items);

  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);

  const bg = darkMode ? COLORS.darkBackground : COLORS.background;
  const surface = darkMode ? COLORS.darkSurface : COLORS.white;
  const textColor = darkMode ? COLORS.darkTextPrimary : COLORS.textPrimary;
  const textSecondary = darkMode ? COLORS.darkTextSecondary : COLORS.textSecondary;

  // ── Budget Save ─────────────────────────────────────────────────────────────
  const handleSaveBudget = async () => {
    const parsed = parseFloat(budgetInput);
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Budget', 'Please enter a valid budget amount greater than 0.');
      return;
    }
    setSavingBudget(true);
    try {
      const monthKey = getCurrentMonthKey();
      await setBudget(monthKey, parsed);
      dispatch(setMonthlyBudget(parsed));
      if (user?.uid) await updateUserProfile(user.uid, { budget: parsed });
      Alert.alert('✅ Budget Updated', `Monthly budget set to ${formatCurrency(parsed, currency)}`);
    } catch (err) {
      Alert.alert('Error', 'Failed to update budget.');
    } finally {
      setSavingBudget(false);
    }
  };

  // ── Notifications ──────────────────────────────────────────────────────────
  const handleToggleNotifications = async (val) => {
    setNotificationsEnabled(val);
    if (val) {
      await scheduleDailyReminder();
      Alert.alert('🔔 Reminders On', 'You will receive a daily reminder at 8 PM.');
    } else {
      await cancelAllNotifications();
      Alert.alert('🔕 Reminders Off', 'Daily reminders have been disabled.');
    }
  };

  // ── Dark Mode ──────────────────────────────────────────────────────────────
  const handleToggleDarkMode = () => dispatch(toggleDarkMode());

  // ── Logout ─────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive', onPress: async () => {
          try {
            await logOutUser();
            dispatch(clearUser());
            dispatch(setExpenses([]));
          } catch (err) {
            Alert.alert('Error', 'Failed to sign out.');
          }
        },
      },
    ]);
  };

  // ── PDF Export ─────────────────────────────────────────────────────────────
  const handleExportPDF = async () => {
    setExportLoading(true);
    try {
      const rows = expenses
        .map(
          (e) =>
            `<tr>
              <td>${e.date}</td>
              <td>${e.category}</td>
              <td>${e.notes || '—'}</td>
              <td style="text-align:right;color:#1A56DB;font-weight:bold;">$${Number(e.amount).toFixed(2)}</td>
            </tr>`
        )
        .join('');

      const totalSpent = expenses.reduce((s, e) => s + Number(e.amount), 0);

      const html = `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; padding: 24px; color: #0F172A; }
              h1 { color: #1A56DB; font-size: 28px; margin-bottom: 4px; }
              .subtitle { color: #64748B; font-size: 14px; margin-bottom: 24px; }
              table { width: 100%; border-collapse: collapse; font-size: 13px; }
              th { background: #1A56DB; color: white; padding: 10px 12px; text-align: left; }
              td { padding: 9px 12px; border-bottom: 1px solid #E2E8F0; }
              tr:nth-child(even) td { background: #F8FAFC; }
              .total { text-align: right; font-size: 18px; font-weight: bold; color: #1A56DB; margin-top: 24px; }
            </style>
          </head>
          <body>
            <h1>💰 FinTrack – Expense Report</h1>
            <p class="subtitle">Generated on ${new Date().toLocaleDateString()} · ${user?.displayName ?? ''}</p>
            <table>
              <thead>
                <tr><th>Date</th><th>Category</th><th>Notes</th><th>Amount</th></tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
            <p class="total">Total: $${totalSpent.toFixed(2)}</p>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Export FinTrack Report' });
    } catch (err) {
      Alert.alert('Export Failed', 'Could not generate the PDF. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  const SettingRow = ({ label, description, right }) => (
    <View style={[styles.row, { borderBottomColor: darkMode ? COLORS.darkBorder : COLORS.divider }]}>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: textColor }]}>{label}</Text>
        {description && <Text style={[styles.rowDesc, { color: textSecondary }]}>{description}</Text>}
      </View>
      {right}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: COLORS.primary }]} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={[styles.container, { backgroundColor: bg }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* PROFILE CARD */}
          <View style={[styles.profileCard, { backgroundColor: surface }, SHADOWS.sm]}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.displayName?.charAt(0)?.toUpperCase() ?? 'U'}
              </Text>
            </View>
            <View>
              <Text style={[styles.profileName, { color: textColor }]}>
                {user?.displayName ?? 'Guest'}
              </Text>
              <Text style={[styles.profileEmail, { color: textSecondary }]}>
                {user?.email ?? ''}
              </Text>
            </View>
          </View>

          {/* BUDGET SECTION */}
          <View style={[styles.section, { backgroundColor: surface }, SHADOWS.sm]}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>💳 Budget</Text>
            <Text style={[styles.sectionDesc, { color: textSecondary }]}>Set your monthly spending limit</Text>
            <View style={styles.budgetInputRow}>
              <Text style={[styles.currencySymbol, { color: COLORS.primary }]}>$</Text>
              <TextInput
                value={budgetInput}
                onChangeText={setBudgetInput}
                keyboardType="decimal-pad"
                style={[styles.budgetInput, { color: textColor, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }]}
                placeholder="2000"
                placeholderTextColor={COLORS.textTertiary}
              />
              <AppButton
                title={savingBudget ? '…' : 'Save'}
                onPress={handleSaveBudget}
                loading={savingBudget}
                size="sm"
                style={styles.budgetSaveBtn}
              />
            </View>
          </View>

          {/* APPEARANCE & NOTIFICATIONS */}
          <View style={[styles.section, { backgroundColor: surface }, SHADOWS.sm]}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>⚙️ Preferences</Text>
            <SettingRow
              label="Dark Mode"
              description="Switch to a dark theme"
              right={
                <Switch
                  value={darkMode}
                  onValueChange={handleToggleDarkMode}
                  trackColor={{ false: COLORS.border, true: COLORS.primary }}
                  thumbColor={COLORS.white}
                />
              }
            />
            <SettingRow
              label="Daily Reminder"
              description="Remind me to log expenses at 8 PM"
              right={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={handleToggleNotifications}
                  trackColor={{ false: COLORS.border, true: COLORS.primary }}
                  thumbColor={COLORS.white}
                />
              }
            />
          </View>

          {/* DATA SECTION */}
          <View style={[styles.section, { backgroundColor: surface }, SHADOWS.sm]}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>📁 Data</Text>
            <AppButton
              title={exportLoading ? 'Generating PDF...' : 'Export Report as PDF'}
              onPress={handleExportPDF}
              loading={exportLoading}
              variant="outline"
              style={styles.exportBtn}
            />
          </View>

          {/* SIGN OUT */}
          <View style={styles.signOutSection}>
            <AppButton
              title="Sign Out"
              onPress={handleLogout}
              variant="danger"
              style={styles.signOutBtn}
            />
          </View>

          <View style={{ height: 40 }} />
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
  headerTitle: { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold, color: COLORS.white },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.base,
    margin: SPACING.base,
    padding: SPACING.base,
    borderRadius: RADIUS.lg,
  },
  avatar: {
    width: 56, height: 56, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold, color: COLORS.primary },
  profileName: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold },
  profileEmail: { fontSize: FONTS.sizes.sm, marginTop: 2 },

  section: {
    marginHorizontal: SPACING.base,
    marginBottom: SPACING.base,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
  },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, marginBottom: 4 },
  sectionDesc: { fontSize: FONTS.sizes.sm, marginBottom: SPACING.base },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
  },
  rowText: { flex: 1, marginRight: SPACING.base },
  rowLabel: { fontSize: FONTS.sizes.base, fontWeight: FONTS.weights.medium },
  rowDesc: { fontSize: FONTS.sizes.sm, marginTop: 2 },

  budgetInputRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  currencySymbol: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold },
  budgetInput: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
  },
  budgetSaveBtn: { minWidth: 70 },

  exportBtn: { width: '100%', marginTop: SPACING.sm },
  signOutSection: { marginHorizontal: SPACING.base },
  signOutBtn: { width: '100%' },
});

export default SettingsScreen;
