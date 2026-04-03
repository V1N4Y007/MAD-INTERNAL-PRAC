// src/navigation/MainNavigator.js
// Bottom tab navigator + AddExpense modal stack

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useSelector } from 'react-redux';

import HomeScreen from '../screens/HomeScreen';
import ReportsScreen from '../screens/ReportsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../utils/theme';

const Tab = createBottomTabNavigator();
const RootStack = createStackNavigator();

// ── Custom FAB Tab Button ──────────────────────────────────────────────────────
const AddTabButton = ({ onPress }) => (
  <TouchableOpacity
    style={styles.fabContainer}
    onPress={onPress}
    activeOpacity={0.85}
  >
    <View style={styles.fab}>
      <Text style={styles.fabIcon}>+</Text>
    </View>
  </TouchableOpacity>
);

// ── Tab Icon ──────────────────────────────────────────────────────────────────
const TabIcon = ({ emoji, label, focused, darkMode }) => (
  <View style={styles.tabIconWrapper}>
    <Text style={[styles.tabEmoji, focused && styles.tabEmojiFocused]}>{emoji}</Text>
    <Text style={[
      styles.tabLabel,
      { color: focused ? COLORS.primary : (darkMode ? COLORS.darkTextSecondary : COLORS.textTertiary) },
    ]}>
      {label}
    </Text>
  </View>
);

// ── Bottom Tab Stack (tabs only, no AddExpense here) ────────────────────────
const TabNavigator = ({ navigation: rootNav }) => {
  const darkMode = useSelector((s) => s.ui.darkMode);
  const tabBarBg = darkMode ? COLORS.darkSurface : COLORS.white;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: [styles.tabBar, { backgroundColor: tabBarBg }],
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home" focused={focused} darkMode={darkMode} />,
        }}
      />
      <Tab.Screen
        name="AddTab"
        component={EmptyScreen}
        listeners={{ tabPress: (e) => { e.preventDefault(); rootNav.navigate('AddExpense'); } }}
        options={{
          tabBarIcon: () => null,
          tabBarButton: (props) => <AddTabButton onPress={() => rootNav.navigate('AddExpense')} />,
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="📊" label="Reports" focused={focused} darkMode={darkMode} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="⚙️" label="Settings" focused={focused} darkMode={darkMode} />,
        }}
      />
    </Tab.Navigator>
  );
};

// Placeholder screen for the AddTab slot
const EmptyScreen = () => null;

// ── Root Stack wrapping Tab + AddExpense modal ────────────────────────────────
const MainNavigator = () => (
  <RootStack.Navigator screenOptions={{ headerShown: false }}>
    <RootStack.Screen name="Tabs" component={TabNavigator} />
    <RootStack.Screen
      name="AddExpense"
      component={AddExpenseScreen}
      options={{ presentation: 'modal' }}
    />
  </RootStack.Navigator>
);

const styles = StyleSheet.create({
  tabBar: {
    height: 70,
    borderTopWidth: 0,
    borderRadius: 20,
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    ...SHADOWS.lg,
  },
  tabIconWrapper: { alignItems: 'center', justifyContent: 'center' },
  tabEmoji: { fontSize: 22, opacity: 0.5 },
  tabEmojiFocused: { opacity: 1 },
  tabLabel: { fontSize: 10, marginTop: 2, fontWeight: FONTS.weights.semibold },

  fabContainer: {
    top: -22,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  fabIcon: { fontSize: 30, color: COLORS.white, lineHeight: 34 },
});

export default MainNavigator;
