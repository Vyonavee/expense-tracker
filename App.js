import { useEffect, useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as db from './db';
import * as reminders from './reminders';
import { quoteOfTheDay } from './quotes';
import { useFonts, PlayfairDisplay_400Regular_Italic } from '@expo-google-fonts/playfair-display';

const DEFAULTS = ['Food', 'Transport', 'Rent', 'Data & airtime', 'School'];
const money = n => 'KSh ' + Math.round(n).toLocaleString('en-KE');
const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export default function App() {
  useFonts({ PlayfairDisplay_400Regular_Italic });
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState({});
  const [custom, setCustom] = useState([]);
  const [newName, setNewName] = useState('');
  const [category, setCategory] = useState(DEFAULTS[0]);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [lessons, setLessons] = useState([]);
  const [lesson, setLesson] = useState('');
  const [remindersOn, setRemindersOn] = useState(false);

  const load = async () => {
    setExpenses(await db.getExpenses());
    setBudgets(await db.getBudgets());
    setCustom(await db.getCategories());
    setLessons(await db.getLessons());
  };
  const run = async task => {
    try { await task(); await load(); setError(''); }
    catch (e) { setError('Could not save or load: ' + e.message); }
  };
  useEffect(() => { run(db.init); }, []);
  useEffect(() => { reminders.isOn().then(setRemindersOn).catch(() => {}); }, []);
  const toggleReminders = async () => {
    try {
      await (remindersOn ? reminders.turnOff() : reminders.turnOn());
      setRemindersOn(!remindersOn); setError('');
    } catch (e) { setError(e.message); }
  };

  const add = () => {
    const value = Number(amount);
    if (!(value > 0)) return setError('Enter an amount above 0.');
    run(async () => {
      await db.addExpense({ amount: value, category, note: note.trim(), date: today() });
      setAmount(''); setNote('');
    });
  };
  const saveBudget = () => {
    const value = Number(limit);
    if (!(value > 0)) return setError('Enter a budget above 0.');
    run(async () => { await db.setBudget(category, value); setLimit(''); });
  };

  const CATEGORIES = [...DEFAULTS, ...custom, 'Other'];
  const addCategory = () => {
    const name = newName.trim();
    if (!name) return setError('Enter a category name.');
    if (CATEGORIES.some(c => c.toLowerCase() === name.toLowerCase())) return setError('That category already exists.');
    run(async () => { await db.addCategory(name); setCategory(name); setNewName(''); });
  };

  const saveLesson = () => {
    const text = lesson.trim();
    if (!text) return setError('Write a note first.');
    run(async () => { await db.addLesson(text, today()); setLesson(''); });
  };

  const month = today().slice(0, 7);
  const thisMonth = expenses.filter(e => e.date.startsWith(month));
  const spent = c => thisMonth.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0);
  const total = thisMonth.reduce((s, e) => s + e.amount, 0);
  const biggest = Math.max(1, ...CATEGORIES.map(spent));

  const warnings = CATEGORIES.filter(c => budgets[c] && spent(c) >= budgets[c] * 0.8);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.screen}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <Text style={s.quote}>“{quoteOfTheDay()}”</Text>
          <Text style={s.label}>Spent this month</Text>
          <Text style={s.total}>{money(total)}</Text>
          {warnings.map(c => (
            <Text key={c} style={s.error}>
              {spent(c) > budgets[c] ? `You're over your ${c} budget.` : `You've used ${Math.floor(spent(c) / budgets[c] * 100)}% of your ${c} budget.`}
            </Text>
          ))}

          {reminders.supported && (
            <Pressable style={s.button} onPress={toggleReminders}>
              <Text style={s.white}>{remindersOn ? 'Turn off reminders' : 'Remind me 3 times a day'}</Text>
            </Pressable>
          )}

          <Text style={s.heading}>Add an expense</Text>
          <View style={s.chips}>
            {CATEGORIES.map(c => (
              <Pressable key={c} onPress={() => setCategory(c)} style={[s.chip, c === category && s.chipOn]}>
                <Text style={c === category && s.white}>{c}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput placeholderTextColor="#6b7a75" style={s.input} placeholder="New category, e.g. Leisure" maxLength={20} value={newName} onChangeText={setNewName} />
          <Pressable style={s.button} onPress={addCategory}><Text style={s.white}>Add category</Text></Pressable>
          <TextInput placeholderTextColor="#6b7a75" style={s.input} placeholder="Amount (KSh)" keyboardType="numeric" value={amount} onChangeText={setAmount} />
          <TextInput placeholderTextColor="#6b7a75" style={s.input} placeholder="Note (optional)" value={note} onChangeText={setNote} />
          <Pressable style={s.button} onPress={add}><Text style={s.white}>Save expense</Text></Pressable>
          <TextInput placeholderTextColor="#6b7a75" style={s.input} placeholder={`Monthly budget for ${category}`} keyboardType="numeric" value={limit} onChangeText={setLimit} />
          <Pressable style={s.button} onPress={saveBudget}><Text style={s.white}>Save budget</Text></Pressable>
          {!!error && <Text style={s.error}>{error}</Text>}

          <Text style={s.heading}>Where it went</Text>
          {CATEGORIES.map(c => {
            const used = spent(c), max = budgets[c];
            const over = max && used > max;
            const width = Math.min(100, (used / (max || biggest)) * 100);
            return (
              <View key={c} style={s.row}>
                <Text style={over && s.error}>
                  {c}: {money(used)}{max ? ` of ${money(max)}` : ''}{over ? ' (over budget)' : ''}
                </Text>
                <View style={s.track}>
                  <View style={[s.bar, { width: `${width}%` }, over && s.barOver]} />
                </View>
              </View>
            );
          })}

          <Text style={s.heading}>Recent expenses</Text>
          {!expenses.length && <Text>No expenses yet. Add your first one above.</Text>}
          {expenses.slice(0, 20).map(e => (
            <View key={e.id} style={s.item}>
              <Text style={s.itemText}>{e.date}  {e.category}  {money(e.amount)}{e.note ? `\n${e.note}` : ''}</Text>
              <Pressable onPress={() => run(() => db.deleteExpense(e.id))}><Text style={s.error}>Delete</Text></Pressable>
            </View>
          ))}

          <Text style={s.heading}>Notes and lessons</Text>
          <TextInput placeholderTextColor="#6b7a75" style={s.input} placeholder="What did you learn about your money?" multiline value={lesson} onChangeText={setLesson} />
          <Pressable style={s.button} onPress={saveLesson}><Text style={s.white}>Save note</Text></Pressable>
          {!!error && <Text style={s.error}>{error}</Text>}
          {lessons.map(l => (
            <View key={l.id} style={s.item}>
              <Text style={s.itemText}>{l.date}{'\n'}{l.text}</Text>
              <Pressable onPress={() => run(() => db.deleteLesson(l.id))}><Text style={s.error}>Delete</Text></Pressable>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const green = '#0b5d4b';
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f7f5' },
  content: { padding: 20, gap: 10, width: '100%', maxWidth: 520, alignSelf: 'center' },
  label: { color: '#4b5a55' },
  quote: { fontFamily: 'PlayfairDisplay_400Regular_Italic', fontSize: 20, lineHeight: 28, color: '#0b5d4b', textAlign: 'center', marginVertical: 8 },
  total: { fontSize: 40, fontWeight: '800', color: green },
  heading: { fontSize: 18, fontWeight: '700', marginTop: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#fff' },
  chipOn: { backgroundColor: green },
  white: { color: '#fff', fontWeight: '600' },
  input: { backgroundColor: '#fff', color: '#111', borderRadius: 8, padding: 12 },
  button: { backgroundColor: green, borderRadius: 8, padding: 14, alignItems: 'center' },
  error: { color: '#b3261e' },
  row: { gap: 4 },
  track: { height: 10, backgroundColor: '#dde7e3', borderRadius: 5 },
  bar: { height: 10, backgroundColor: green, borderRadius: 5 },
  barOver: { backgroundColor: '#b3261e' },
  item: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', padding: 12, borderRadius: 8 },
  itemText: { flex: 1 },
});