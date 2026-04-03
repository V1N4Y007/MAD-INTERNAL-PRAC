// src/services/firebase.js
// Firebase configuration and service functions for Auth and Firestore.
//
// ⚠️  ACTION REQUIRED:
//    Replace the placeholder values below with your actual Firebase project config.
//    Go to: https://console.firebase.google.com → Your Project → Project Settings → Web Apps
//
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getReactNativePersistence,
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';

// ─── Firebase Config ──────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: 'AIzaSyBXvyaeUO3ygLfLyM_ak1iQEL0CWbenBGk',
  authDomain: 'fintrack-5166e.firebaseapp.com',
  projectId: 'fintrack-5166e',
  storageBucket: 'fintrack-5166e.firebasestorage.app',
  messagingSenderId: '467565711285',
  appId: '1:467565711285:web:97397e53f124bb9ecf93fc',
  measurementId: 'G-Z18672VZ0F',
};
// ─────────────────────────────────────────────────────────────────────────────

// Initialize Firebase (prevent duplicate init in hot-reload)
let app;
let auth;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
  // Use AsyncStorage persistence for React Native (replaces browser localStorage)
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} else {
  app = getApp();
  auth = getAuth(app);
}
const db = getFirestore(app);

// ─── Auth Services ────────────────────────────────────────────────────────────

export const signUpUser = async (email, password, displayName) => {
  try {
    console.log('[Firebase] Starting signup for:', email);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log('[Firebase] Auth created user:', userCredential.user.uid);
    await updateProfile(userCredential.user, { displayName });
    console.log('[Firebase] Profile updated');
    // Create user document in Firestore
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      uid: userCredential.user.uid,
      email,
      displayName,
      createdAt: serverTimestamp(),
      budget: 2000,
      currency: 'USD',
      darkMode: false,
    });
    console.log('[Firebase] Firestore user doc created');
    return userCredential.user;
  } catch (err) {
    console.error('[Firebase.signUpUser] Error:', err.code, err.message);
    throw err; // Re-throw to SignupScreen
  }
};

export const logInUser = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

export const logOutUser = async () => {
  await signOut(auth);
};

export const onAuthChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

// ─── User Profile ─────────────────────────────────────────────────────────────

export const getUserProfile = async (uid) => {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

export const updateUserProfile = async (uid, data) => {
  const docRef = doc(db, 'users', uid);
  await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
};

// ─── Expenses ─────────────────────────────────────────────────────────────────

export const addExpenseToFirestore = async (uid, expense) => {
  const colRef = collection(db, 'users', uid, 'expenses');
  const docRef = await addDoc(colRef, {
    ...expense,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateExpenseInFirestore = async (uid, expenseId, data) => {
  const docRef = doc(db, 'users', uid, 'expenses', expenseId);
  await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
};

export const deleteExpenseFromFirestore = async (uid, expenseId) => {
  const docRef = doc(db, 'users', uid, 'expenses', expenseId);
  await deleteDoc(docRef);
};

export const fetchExpensesFromFirestore = async (uid) => {
  const colRef = collection(db, 'users', uid, 'expenses');
  const q = query(colRef, orderBy('date', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

/**
 * Batch sync: upsert multiple expense records at once.
 * Used for offline → online sync of pending local changes.
 */
export const batchSyncExpenses = async (uid, expenses) => {
  const batch = writeBatch(db);
  expenses.forEach((expense) => {
    const ref = expense.firestoreId
      ? doc(db, 'users', uid, 'expenses', expense.firestoreId)
      : doc(collection(db, 'users', uid, 'expenses'));
    batch.set(ref, {
      localId: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      notes: expense.notes || '',
      updatedAt: serverTimestamp(),
    }, { merge: true });
  });
  await batch.commit();
};

export { auth, db };
