// src/services/syncManager.js
// Handles offline → online data synchronization
// Strategy: last-write-wins using `updatedAt` timestamps

import * as Network from 'expo-network';
import {
  getPendingExpenses,
  markExpenseSynced,
  getAllExpenses,
  insertExpense,
  updateExpense,
} from './database';
import {
  batchSyncExpenses,
  fetchExpensesFromFirestore,
  updateUserProfile,
} from './firebase';
import { generateId } from '../utils/helpers';
import { SYNC_STATUS } from '../utils/constants';

/**
 * Push all locally pending expenses to Firestore.
 * After a successful sync, mark them as 'synced' locally.
 */
export const syncToCloud = async (uid) => {
  try {
    const netState = await Network.getNetworkStateAsync();
    if (!netState.isConnected || !netState.isInternetReachable) {
      console.log('[Sync] Offline – skipping cloud push');
      return { success: false, reason: 'offline' };
    }

    const pending = await getPendingExpenses();
    if (pending.length === 0) {
      console.log('[Sync] No pending expenses to sync');
      return { success: true, synced: 0 };
    }

    console.log(`[Sync] Syncing ${pending.length} pending expense(s)...`);
    await batchSyncExpenses(uid, pending);

    // We treat the Firestore-assigned IDs as the same as localId after batch sync
    for (const expense of pending) {
      await markExpenseSynced(expense.id, expense.firestoreId || expense.id);
    }

    console.log(`[Sync] Successfully synced ${pending.length} expense(s)`);
    return { success: true, synced: pending.length };
  } catch (error) {
    console.error('[Sync] Sync failed:', error.message);
    return { success: false, reason: error.message };
  }
};

/**
 * Pull fresh data from Firestore and merge into local SQLite.
 * Last-write-wins: if Firestore updatedAt > local updatedAt, Firestore wins.
 */
export const syncFromCloud = async (uid) => {
  try {
    const netState = await Network.getNetworkStateAsync();
    if (!netState.isConnected || !netState.isInternetReachable) {
      console.log('[Sync] Offline – skipping cloud pull');
      return null;
    }

    const remoteExpenses = await fetchExpensesFromFirestore(uid);
    if (!remoteExpenses || remoteExpenses.length === 0) return [];

    const localExpenses = await getAllExpenses();
    const localMap = {};
    localExpenses.forEach((e) => {
      if (e.firestoreId) localMap[e.firestoreId] = e;
    });

    // Merge: insert or update local records based on remote snapshot
    for (const remote of remoteExpenses) {
      const local = localMap[remote.id];
      if (!local) {
        // New record from another device – insert locally
        await insertExpense({
          id: remote.localId || generateId(),
          amount: remote.amount,
          category: remote.category,
          date: remote.date,
          notes: remote.notes || '',
          syncStatus: SYNC_STATUS.SYNCED,
          firestoreId: remote.id,
          createdAt: remote.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        });
      } else {
        // Exists locally – compare timestamps (last-write-wins)
        const remoteTime = remote.updatedAt?.toDate?.() || new Date(0);
        const localTime = new Date(local.updatedAt || 0);
        if (remoteTime > localTime) {
          await updateExpense(local.id, {
            amount: remote.amount,
            category: remote.category,
            date: remote.date,
            notes: remote.notes || '',
            syncStatus: SYNC_STATUS.SYNCED,
            firestoreId: remote.id,
          });
        }
      }
    }

    console.log(`[Sync] Pulled ${remoteExpenses.length} expense(s) from cloud`);
    return remoteExpenses;
  } catch (error) {
    console.error('[Sync] Pull from cloud failed:', error.message);
    return null;
  }
};

/**
 * Full two-way sync: push → pull.
 */
export const fullSync = async (uid) => {
  await syncToCloud(uid);
  return await syncFromCloud(uid);
};
