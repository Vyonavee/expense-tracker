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
    CREATE TABLE IF NOT EXISTS categories (name TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS lessons (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, date TEXT NOT NULL);
  `);
}
export async function getCategories() {
  const rows = await db.getAllAsync('SELECT name FROM categories ORDER BY rowid');
  return rows.map(r => r.name);
}
export const addCategory = name => db.runAsync('INSERT INTO categories (name) VALUES (?)', [name]);
export const getLessons = () => db.getAllAsync('SELECT * FROM lessons ORDER BY id DESC');
export const addLesson = (text, date) => db.runAsync('INSERT INTO lessons (text, date) VALUES (?, ?)', [text, date]);
export const deleteLesson = id => db.runAsync('DELETE FROM lessons WHERE id = ?', [id]);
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