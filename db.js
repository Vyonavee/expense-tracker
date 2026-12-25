// Phones (Android/iOS): SQLite
import * as SQLite from 'expo-sqlite';
let db;

export async function init() {
  db = await SQLite.openDatabaseAsync('expenses.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL, category TEXT NOT NULL, note TEXT, date TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS budgets (category TEXT PRIMARY KEY, amount REAL NOT NULL);
  `);
}
export const getExpenses = () => db.getAllAsync('SELECT * FROM expenses ORDER BY date DESC, id DESC');
export const addExpense = e => db.runAsync(
  'INSERT INTO expenses (amount, category, note, date) VALUES (?, ?, ?, ?)',
  [e.amount, e.category, e.note, e.date]);
export const deleteExpense = id => db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
export async function getBudgets() {
  const rows = await db.getAllAsync('SELECT * FROM budgets');
  return Object.fromEntries(rows.map(r => [r.category, r.amount]));
}
export const setBudget = (category, amount) => db.runAsync(
  'INSERT OR REPLACE INTO budgets (category, amount) VALUES (?, ?)', [category, amount]);
