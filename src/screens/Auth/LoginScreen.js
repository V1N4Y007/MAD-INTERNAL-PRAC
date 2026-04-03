// src/screens/Auth/LoginScreen.js
// Firebase email/password login with form validation

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { setUser, setAuthError, setAuthLoading } from '../../store/slices/authSlice';
import { logInUser } from '../../services/firebase';
import { validateAuth } from '../../utils/helpers';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import AppInput from '../../components/AppInput';
import AppButton from '../../components/AppButton';

const LoginScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    const validationErrors = validateAuth({ ...form, isSignup: false });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    dispatch(setAuthLoading(true));
    try {
      const user = await logInUser(form.email.trim(), form.password);
      dispatch(setUser({ uid: user.uid, email: user.email, displayName: user.displayName }));
    } catch (err) {
      const message =
        err.code === 'auth/user-not-found' ? 'No account found with this email.' :
        err.code === 'auth/wrong-password' ? 'Incorrect password. Please try again.' :
        err.code === 'auth/invalid-email' ? 'Invalid email address.' :
        'Login failed. Please try again.';
      dispatch(setAuthError(message));
      Alert.alert('Login Failed', message);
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
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSubtitle}>Sign in to your account</Text>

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
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            error={errors.password}
            right={
              <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
            }
            onRightPress={() => setShowPassword((p) => !p)}
          />

          <AppButton
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginBtn}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.footerLink}>Create one</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.primary },
  container: { flexGrow: 1, paddingHorizontal: SPACING.base, paddingTop: 80, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: SPACING.xxl },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.base,
  },
  logoEmoji: { fontSize: 40 },
  appName: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: FONTS.weights.extrabold,
    color: COLORS.white,
    letterSpacing: 1,
  },
  tagline: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.75)', marginTop: 4 },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    ...getPlatformShadow(),
  },
  cardTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  cardSubtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginBottom: SPACING.xl },
  loginBtn: { marginTop: SPACING.sm, width: '100%' },
  eyeIcon: { fontSize: 16 },

  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.xl },
  footerText: { fontSize: FONTS.sizes.base, color: 'rgba(255,255,255,0.8)' },
  footerLink: { fontSize: FONTS.sizes.base, color: COLORS.white, fontWeight: FONTS.weights.bold },
});

function getPlatformShadow() {
  return Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20 },
    android: { elevation: 10 },
  });
}

export default LoginScreen;
