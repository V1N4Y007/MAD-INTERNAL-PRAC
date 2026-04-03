# 💰 FinTrack – Smart Expense & Budget Tracker

A production-ready cross-platform mobile app built with **React Native (Expo)** to help users track expenses, manage budgets, and visualize financial data.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (Android / iOS)

### 1. Install Dependencies
```bash
cd FinTrack
npm install
```

### 2. Configure Firebase

> **⚠️ Required before the app will work!**

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (or use an existing one)
3. Enable **Email/Password Authentication** under *Authentication → Sign-in method*
4. Create a **Firestore Database** (start in Production mode, then update rules below)
5. Register a **Web App** and copy the config
6. Open `src/services/firebase.js` and replace:

```js
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
```

### 3. Firebase Security Rules

Paste these rules into your Firestore Rules editor:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /expenses/{expenseId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

### 4. Run the App
```bash
npx expo start
```
Then scan the QR code with your Expo Go app.

---

## 📱 Features

| Feature | Status |
|---------|--------|
| Email / Password Auth | ✅ |
| Add / Edit / Delete Expenses | ✅ |
| 8 Expense Categories | ✅ |
| Monthly Budget Tracking | ✅ |
| Budget Alerts (80% & 100%) | ✅ |
| Daily Reminder Notifications | ✅ |
| Pie Chart (Category Distribution) | ✅ |
| Bar Chart (6-Month Trend) | ✅ |
| Offline Storage (SQLite) | ✅ |
| Cloud Sync (Firestore) | ✅ |
| Last-Write-Wins Conflict Resolution | ✅ |
| Dark Mode | ✅ |
| Export Report as PDF | ✅ |
| Search & Filter Expenses | ✅ |

---

## 📂 Project Structure

```
FinTrack/
├── App.js                     # Root: bootstraps DB + notifications
├── app.json                   # Expo config
├── src/
│   ├── components/            # Reusable UI components
│   │   ├── AppButton.js
│   │   ├── AppInput.js
│   │   ├── ExpenseCard.js
│   │   ├── BudgetProgressBar.js
│   │   └── SummaryCard.js
│   ├── screens/
│   │   ├── Auth/
│   │   │   ├── LoginScreen.js
│   │   │   └── SignupScreen.js
│   │   ├── HomeScreen.js      # Dashboard
│   │   ├── AddExpenseScreen.js
│   │   ├── ReportsScreen.js   # Charts + Expense list
│   │   └── SettingsScreen.js
│   ├── navigation/
│   │   ├── AppNavigator.js    # Root navigator
│   │   ├── AuthNavigator.js   # Login/Signup stack
│   │   └── MainNavigator.js   # Bottom tabs + modal
│   ├── store/
│   │   ├── index.js           # Redux store
│   │   └── slices/
│   │       ├── authSlice.js
│   │       ├── expensesSlice.js
│   │       ├── budgetSlice.js
│   │       └── uiSlice.js
│   ├── services/
│   │   ├── firebase.js        # Auth + Firestore
│   │   ├── database.js        # SQLite (offline)
│   │   ├── notifications.js   # Expo Notifications
│   │   └── syncManager.js     # Offline ↔ Cloud sync
│   └── utils/
│       ├── theme.js           # Colors, fonts, spacing
│       ├── helpers.js         # Utility functions
│       └── constants.js       # Categories, storage keys
```

---

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| React Native (Expo SDK 54) | Cross-platform mobile |
| Redux Toolkit | State management |
| React Navigation v6 | Navigation |
| Firebase Auth + Firestore | Auth and cloud sync |
| expo-sqlite | Local offline storage |
| react-native-chart-kit | Pie and Bar charts |
| expo-notifications | Budget alerts and reminders |
| expo-print + expo-sharing | PDF export |

---

## 🔒 Security

- **User data isolation**: Firestore rules restrict each user to their own data
- **Offline-first**: All data is stored locally first; Firebase is a sync layer, not the source of truth
- **No data leakage**: Auth state changes clear all Redux store data

---

## 🧪 Testing

1. Run the app on a physical device for full notification support
2. Add a few expenses and verify they appear on the Dashboard
3. Go offline (airplane mode) and add more expenses – they'll be marked as ⏳ pending
4. Reconnect and pull-to-refresh – expenses sync to Firestore
5. Set a budget and confirm the progress bar updates correctly
6. Test alerts by setting a very low budget

---

## 📄 License

MIT License – Feel free to use, modify, and distribute.
