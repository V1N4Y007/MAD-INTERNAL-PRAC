// src/components/AppInput.js
// Reusable text input with label, error display, and dark mode support

import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/theme';

const AppInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  keyboardType = 'default',
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  style,
  inputStyle,
  left,                    // left icon/element
  right,                   // right icon/element (e.g., eye toggle)
  onRightPress,
  ...rest
}) => {
  const darkMode = useSelector((s) => s.ui.darkMode);
  const [focused, setFocused] = useState(false);

  const containerBorderColor = () => {
    if (error) return COLORS.danger;
    if (focused) return COLORS.primary;
    return darkMode ? COLORS.darkBorder : COLORS.border;
  };

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <Text style={[styles.label, darkMode && styles.labelDark]}>{label}</Text>
      )}
      <View
        style={[
          styles.inputContainer,
          { borderColor: containerBorderColor() },
          darkMode && styles.inputContainerDark,
          focused && styles.focused,
        ]}
      >
        {left && <View style={styles.adornment}>{left}</View>}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textTertiary}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            darkMode && styles.inputDark,
            multiline && styles.multiline,
            inputStyle,
          ]}
          {...rest}
        />
        {right && (
          <TouchableOpacity onPress={onRightPress} style={styles.adornment}>
            {right}
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: SPACING.base },
  label: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  labelDark: { color: COLORS.darkTextSecondary },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.base,
  },
  inputContainerDark: { backgroundColor: COLORS.darkSurface, borderColor: COLORS.darkBorder },
  focused: { borderColor: COLORS.primary },
  adornment: { marginRight: SPACING.sm },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: FONTS.sizes.base,
    color: COLORS.textPrimary,
  },
  inputDark: { color: COLORS.darkTextPrimary },
  multiline: { textAlignVertical: 'top', minHeight: 80 },
  error: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.danger,
    marginTop: SPACING.xs,
  },
});

export default AppInput;
