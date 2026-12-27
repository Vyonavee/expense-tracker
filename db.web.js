// Web build: browser localStorage, same functions as db.js
const read = (key, empty) => JSON.parse(localStorage.getItem(key)) ?? empty;
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export async function init() {}
export async function getExpenses() { return read('expenses', []); }
export async function addExpense(e) { write('expenses', [{ ...e, id: Date.now() }, ...read('expenses', [])]); }
export async function deleteExpense(id) { write('expenses', read('expenses', []).filter(e => e.id !== id)); }
export async function getBudgets() { return read('budgets', {}); }
export async function setBudget(category, amount) { write('budgets', { ...read('budgets', {}), [category]: amount }); }
export async function getCategories() { return read('categories', []); }
export async function addCategory(name) { write('categories', [...read('categories', []), name]); }
export async function getLessons() { return read('lessons', []); }
export async function addLesson(text, date) { write('lessons', [{ id: Date.now(), text, date }, ...read('lessons', [])]); }
export async function deleteLesson(id) { write('lessons', read('lessons', []).filter(l => l.id !== id)); }