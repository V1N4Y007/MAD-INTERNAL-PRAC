// App.js
// Root application component: initialises DB, notifications, Redux store, and navigation

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';

import store from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { initDatabase } from './src/services/database';
import { registerForNotifications, scheduleDailyReminder } from './src/services/notifications';

export default function App() {
  useEffect(() => {
    const bootstrap = async () => {
      try {
        // 1. Initialize SQLite database
        await initDatabase();
        console.log('[App] Database ready');

        // 2. Register for push notifications and schedule daily reminder
        const granted = await registerForNotifications();
        if (granted) {
          await scheduleDailyReminder();
          console.log('[App] Notifications ready');
        }
      } catch (err) {
        console.error('[App] Bootstrap error:', err);
      }
    };

    bootstrap();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Provider store={store}>
          <AppNavigator />
          <StatusBar style="auto" />
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
