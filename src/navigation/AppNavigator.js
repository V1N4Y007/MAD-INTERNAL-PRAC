// src/navigation/AppNavigator.js
// Root navigator: conditionally renders Auth or Main stack based on Redux auth state

import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

import { setUser, clearUser, setAuthLoading } from '../store/slices/authSlice';
import { onAuthChange } from '../services/firebase';
import { COLORS } from '../utils/theme';

import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

const RootStack = createStackNavigator();

const AppNavigator = () => {
  const dispatch = useDispatch();
  const { user, isLoading } = useSelector((s) => s.auth);

  // Listen to Firebase auth state changes
  useEffect(() => {
    dispatch(setAuthLoading(true));
    const unsubscribe = onAuthChange((firebaseUser) => {
      if (firebaseUser) {
        dispatch(setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
        }));
      } else {
        dispatch(clearUser());
      }
    });
    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <RootStack.Screen name="Main" component={MainNavigator} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
});

export default AppNavigator;
