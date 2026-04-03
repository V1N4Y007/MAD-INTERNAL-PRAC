// src/components/AppButton.js
// Reusable animated button component

import React, { useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';

const AppButton = ({
  title,
  onPress,
  variant = 'primary',   // 'primary' | 'outline' | 'ghost' | 'danger'
  size = 'md',           // 'sm' | 'md' | 'lg'
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}) => {
  const darkMode = useSelector((s) => s.ui.darkMode);
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 50 }).start();
  };
  const onPressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  };

  const getContainerStyle = () => {
    const base = [styles.base, styles[`size_${size}`]];
    if (variant === 'primary') base.push(styles.primary, disabled && styles.disabled);
    if (variant === 'outline') base.push(styles.outline, darkMode && styles.outlineDark);
    if (variant === 'ghost')   base.push(styles.ghost);
    if (variant === 'danger')  base.push(styles.danger);
    return base;
  };

  const getTextStyle = () => {
    const base = [styles.text, styles[`textSize_${size}`]];
    if (variant === 'primary') base.push(styles.textPrimary);
    if (variant === 'outline') base.push(styles.textOutline, darkMode && styles.textOutlineDark);
    if (variant === 'ghost')   base.push(styles.textGhost, darkMode && styles.textGhostDark);
    if (variant === 'danger')  base.push(styles.textPrimary);
    return base;
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled || loading}
        activeOpacity={0.9}
        style={[...getContainerStyle(), style]}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'outline' ? COLORS.primary : COLORS.white} size="small" />
        ) : (
          <>
            {icon && icon}
            <Text style={[...getTextStyle(), textStyle]}>{title}</Text>
          </>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
  },
  // Sizes
  size_sm: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.base },
  size_md: { paddingVertical: 14, paddingHorizontal: SPACING.xl },
  size_lg: { paddingVertical: SPACING.base, paddingHorizontal: SPACING.xxl },
  // Variants
  primary: { backgroundColor: COLORS.primary, ...SHADOWS.md },
  outline: { borderWidth: 1.5, borderColor: COLORS.primary, backgroundColor: 'transparent' },
  outlineDark: { borderColor: COLORS.accent },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: COLORS.danger, ...SHADOWS.sm },
  disabled: { backgroundColor: COLORS.textTertiary, ...SHADOWS.sm },

  // Text
  text: { fontWeight: FONTS.weights.semibold, letterSpacing: 0.3 },
  textSize_sm: { fontSize: FONTS.sizes.sm },
  textSize_md: { fontSize: FONTS.sizes.base },
  textSize_lg: { fontSize: FONTS.sizes.lg },
  textPrimary: { color: COLORS.white },
  textOutline: { color: COLORS.primary },
  textOutlineDark: { color: COLORS.accent },
  textGhost: { color: COLORS.primary },
  textGhostDark: { color: COLORS.accent },
});

export default AppButton;
