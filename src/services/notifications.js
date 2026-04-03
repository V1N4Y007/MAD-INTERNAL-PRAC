// src/services/notifications.js
// Expo Notifications setup – daily reminders and budget alerts

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// How to display notifications when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ─── Permissions ──────────────────────────────────────────────────────────────
export const registerForNotifications = async () => {
  if (!Device.isDevice) {
    console.warn('[Notifications] Push notifications only work on physical devices');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('[Notifications] Permission denied');
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('fintrack', {
      name: 'FinTrack Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1A56DB',
    });
  }

  console.log('[Notifications] Permissions granted');
  return true;
};

// ─── Immediate Alerts ─────────────────────────────────────────────────────────

/**
 * Show a budget warning/exceeded notification immediately.
 * @param {'warning' | 'exceeded'} type
 * @param {number} percentage - current spending percentage
 */
export const sendBudgetAlert = async (type, percentage) => {
  const isExceeded = type === 'exceeded';
  await Notifications.scheduleNotificationAsync({
    content: {
      title: isExceeded ? '🚨 Budget Exceeded!' : '⚠️ Budget Warning',
      body: isExceeded
        ? `You've exceeded your monthly budget! Time to review your spending.`
        : `You've used ${Math.round(percentage)}% of your monthly budget. Slow down!`,
      data: { type, percentage },
      channelId: 'fintrack',
    },
    trigger: null, // trigger immediately
  });
};

// ─── Scheduled Daily Reminder ─────────────────────────────────────────────────

/**
 * Schedule a daily reminder at 8 PM to log expenses.
 * Cancels any previously scheduled reminders first.
 */
export const scheduleDailyReminder = async () => {
  // Cancel existing scheduled notifications
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '💰 FinTrack Daily Reminder',
      body: "Don't forget to log your expenses today!",
      channelId: 'fintrack',
    },
    trigger: {
      hour: 20, // 8:00 PM
      minute: 0,
      repeats: true,
    },
  });

  console.log('[Notifications] Daily reminder scheduled at 8 PM');
};

export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};
