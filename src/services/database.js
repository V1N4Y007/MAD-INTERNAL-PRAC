// src/services/database.js
// SQLite local database for offline-first storage
// Uses expo-sqlite v14+ API (openDatabaseAsync)

import * as SQLite from 'expo-sqlite';

let db = null;

// ─── Init DB ──────────────────────────────────────────────────────────────────
export const initDatabase = async () => {
  db = await SQLite.openDatabaseAsync('fintrack.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      syncStatus TEXT DEFAULT 'pending',
      firestoreId TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      monthKey TEXT NOT NULL,
      totalBudget REAL NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);

  console.log('[DB] Database initialized');
  return db;
};

const getDb = () => {
  if (!db) throw new Error('[DB] Database not initialized. Call initDatabase() first.');
  return db;
};

// ─── Expenses ─────────────────────────────────────────────────────────────────

export const insertExpense = async (expense) => {
  const d = getDb();
  const now = new Date().toISOString();
  await d.runAsync(
    `INSERT INTO expenses (id, amount, category, date, notes, syncStatus, firestoreId, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      expense.id,
      expense.amount,
      expense.category,
      expense.date,
      expense.notes || '',
      expense.syncStatus || 'pending',
      expense.firestoreId || null,
      expense.createdAt || now,
      now,
    ]
  );
};

export const updateExpense = async (id, fields) => {
  const d = getDb();
  const now = new Date().toISOString();
  const { amount, category, date, notes, syncStatus, firestoreId } = fields;
  await d.runAsync(
    `UPDATE expenses SET amount=?, category=?, date=?, notes=?, syncStatus=?, firestoreId=?, updatedAt=?
     WHERE id=?`,
    [amount, category, date, notes || '', syncStatus || 'pending', firestoreId || null, now, id]
  );
};

export const deleteExpense = async (id) => {
  const d = getDb();
  await d.runAsync('DELETE FROM expenses WHERE id=?', [id]);
};

export const getAllExpenses = async () => {
  const d = getDb();
  return await d.getAllAsync('SELECT * FROM expenses ORDER BY date DESC');
};

export const getPendingExpenses = async () => {
  const d = getDb();
  return await d.getAllAsync("SELECT * FROM expenses WHERE syncStatus='pending'");
};

export const markExpenseSynced = async (localId, firestoreId) => {
  const d = getDb();
  const now = new Date().toISOString();
  await d.runAsync(
    "UPDATE expenses SET syncStatus='synced', firestoreId=?, updatedAt=? WHERE id=?",
    [firestoreId, now, localId]
  );
};

// ─── Budgets ──────────────────────────────────────────────────────────────────

export const setBudget = async (monthKey, totalBudget) => {
  const d = getDb();
  const now = new Date().toISOString();
  await d.runAsync(
    `INSERT INTO budgets (id, monthKey, totalBudget, updatedAt) VALUES (?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET totalBudget=excluded.totalBudget, updatedAt=excluded.updatedAt`,
    [monthKey, monthKey, totalBudget, now]
  );
};

export const getBudget = async (monthKey) => {
  const d = getDb();
  const row = await d.getFirstAsync('SELECT * FROM budgets WHERE monthKey=?', [monthKey]);
  return row ? row.totalBudget : null;
};
