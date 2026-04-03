// src/screens/Auth/SignupScreen.js
// Firebase email/password registration with validation

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { setUser, setAuthError, setAuthLoading } from '../../store/slices/authSlice';
import { signUpUser } from '../../services/firebase';
import { validateAuth } from '../../utils/helpers';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import AppInput from '../../components/AppInput';
import AppButton from '../../components/AppButton';

const SignupScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async () => {
    const validationErrors = validateAuth({ ...form, isSignup: true });
    if (form.password !== form.confirm) {
      validationErrors.confirm = 'Passwords do not match';
    }
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    dispatch(setAuthLoading(true));
    try {
      const user = await signUpUser(form.email.trim(), form.password, form.name.trim());
      dispatch(setUser({ uid: user.uid, email: user.email, displayName: user.displayName }));
    } catch (err) {
      console.error('[SignupScreen] Full error:', err, err.code, err.message);
      const message =
        err.code === 'auth/email-already-in-use' ? 'An account with this email already exists.' :
        err.code === 'auth/weak-password' ? 'Password is too weak. Use at least 6 characters.' :
        'Sign up failed. Please try again.';
      dispatch(setAuthError(message));
      Alert.alert('Sign Up Failed', message);
    } finally {
      setLoading(false);
    }
  };

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.flex}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoEmoji}>💰</Text>
          </View>
          <Text style={styles.appName}>FinTrack</Text>
          <Text style={styles.tagline}>Smart Expense & Budget Tracker</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create account</Text>
          <Text style={styles.cardSubtitle}>Start tracking your finances today</Text>

          <AppInput
            label="Full Name"
            value={form.name}
            onChangeText={(v) => update('name', v)}
            placeholder="John Doe"
            autoCapitalize="words"
            error={errors.name}
          />
          <AppInput
            label="Email"
            value={form.email}
            onChangeText={(v) => update('email', v)}
            placeholder="your@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
          <AppInput
            label="Password"
            value={form.password}
            onChangeText={(v) => update('password', v)}
            placeholder="Min. 6 characters"
            secureTextEntry={!showPassword}
            error={errors.password}
            right={<Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>}
            onRightPress={() => setShowPassword((p) => !p)}
          />
          <AppInput
            label="Confirm Password"
            value={form.confirm}
            onChangeText={(v) => update('confirm', v)}
            placeholder="Repeat password"
            secureTextEntry={!showPassword}
            error={errors.confirm}
          />

          <AppButton
            title="Create Account"
            onPress={handleSignup}
            loading={loading}
            style={styles.signupBtn}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.primary },
  container: { flexGrow: 1, paddingHorizontal: SPACING.base, paddingTop: 60, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: SPACING.xl },
  logoContainer: {
    width: 70,
    height: 70,
    borderRadius: RADIUS.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  logoEmoji: { fontSize: 34 },
  appName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.extrabold,
    color: COLORS.white,
    letterSpacing: 1,
  },
  tagline: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20 },
      android: { elevation: 10 },
    }),
  },
  cardTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  cardSubtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginBottom: SPACING.xl },
  signupBtn: { marginTop: SPACING.sm, width: '100%' },
  eyeIcon: { fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.xl },
  footerText: { fontSize: FONTS.sizes.base, color: 'rgba(255,255,255,0.8)' },
  footerLink: { fontSize: FONTS.sizes.base, color: COLORS.white, fontWeight: FONTS.weights.bold },
});

export default SignupScreen;
