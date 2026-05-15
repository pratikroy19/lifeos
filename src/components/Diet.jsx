import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const MEAL_TYPES = [
  { id: 'Breakfast', emoji: '🌅', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-200 dark:border-amber-500/20' },
  { id: 'Lunch',     emoji: '☀️', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-500/10', border: 'border-orange-200 dark:border-orange-500/20' },
  { id: 'Dinner',    emoji: '🌙', color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-500/10', border: 'border-indigo-200 dark:border-indigo-500/20' },
  { id: 'Snack',     emoji: '🍎', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/20' },
];

const MEAL_MAP = Object.fromEntries(MEAL_TYPES.map((m) => [m.id, m]));

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function formatTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hr = parseInt(h, 10);
  const ampm = hr >= 12 ? 'PM' : 'AM';
  return `${hr % 12 || 12}:${m} ${ampm}`;
}

/* ===== Macro Ring ===== */
function MacroRing({ value, max, label, color, unit }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const r = 28, c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeWidth="4" className="text-slate-100 dark:text-white/5" />
          <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={offset}
            className="transition-all duration-700 ease-out" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{Math.round(pct)}%</span>
        </div>
      </div>
      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-[10px] text-slate-400 dark:text-slate-500">{value}{unit} / {max}{unit}</p>
    </div>
  );
}

/* ===== Add Meal Form ===== */
function MealForm({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'Breakfast', calories: '', protein: '', carbs: '', fat: '', time: '' });
  const up = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAdd({
      id: generateId(),
      name: form.name.trim(),
      type: form.type,
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
      time: form.time || null,
    });
    setForm({ name: '', type: 'Breakfast', calories: '', protein: '', carbs: '', fat: '', time: '' });
    setOpen(false);
  };

  if (!open) {
    return (
      <button id="add-meal-btn" onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
        Log Meal
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="glass-card rounded-2xl p-5 mb-6 animate-scale-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
          <span>🍽️</span> Log Meal
        </h3>
        <button type="button" onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
          <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <input id="meal-name" type="text" value={form.name} onChange={(e) => up('name', e.target.value)} className="input-field" placeholder="What did you eat?" autoFocus />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Meal Type</label>
          <div className="flex gap-2">
            {MEAL_TYPES.map((mt) => (
              <button key={mt.id} type="button" onClick={() => up('type', mt.id)}
                className={`flex-1 py-2 px-1 rounded-lg text-[11px] font-semibold transition-all border text-center
                  ${form.type === mt.id ? `${mt.bg} ${mt.color} ${mt.border}` : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'}`}>
                <span className="block text-sm mb-0.5">{mt.emoji}</span>{mt.id}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Time</label>
          <input id="meal-time" type="time" value={form.time} onChange={(e) => up('time', e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Calories (kcal)</label>
          <input type="number" min="0" value={form.calories} onChange={(e) => up('calories', e.target.value)} className="input-field" placeholder="0" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Protein (g)</label>
          <input type="number" min="0" value={form.protein} onChange={(e) => up('protein', e.target.value)} className="input-field" placeholder="0" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Carbs (g)</label>
          <input type="number" min="0" value={form.carbs} onChange={(e) => up('carbs', e.target.value)} className="input-field" placeholder="0" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Fat (g)</label>
          <input type="number" min="0" value={form.fat} onChange={(e) => up('fat', e.target.value)} className="input-field" placeholder="0" />
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-white/5">
        <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">Cancel</button>
        <button type="submit" className="btn-primary" id="submit-meal-btn">Log Meal</button>
      </div>
    </form>
  );
}

/* ===== Meal Card ===== */
function MealCard({ meal, onDelete }) {
  const mt = MEAL_MAP[meal.type] || MEAL_TYPES[0];
  return (
    <div className="glass-card rounded-xl p-4 animate-fade-in-up group">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl ${mt.bg} flex items-center justify-center flex-shrink-0 border ${mt.border} text-lg`}>
          {mt.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-white truncate">{meal.name}</h4>
            {meal.time && <span className="text-[10px] text-slate-400 dark:text-slate-500 flex-shrink-0">{formatTime(meal.time)}</span>}
          </div>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold mt-1 ${mt.bg} ${mt.color} border ${mt.border}`}>
            {meal.type}
          </span>
          <div className="flex flex-wrap gap-3 mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>🔥 {meal.calories} kcal</span>
            <span className="text-blue-500">P: {meal.protein}g</span>
            <span className="text-amber-500">C: {meal.carbs}g</span>
            <span className="text-rose-500">F: {meal.fat}g</span>
          </div>
        </div>
        <button onClick={() => onDelete(meal.id)}
          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 flex-shrink-0">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </div>
    </div>
  );
}

/* ===== Main Diet Component ===== */
export default function Diet() {
  const [allMeals, setAllMeals] = useLocalStorage('lifeos_diet', []);
  const [calorieGoal, setCalorieGoal] = useLocalStorage('lifeos_diet_goal', 2000);
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(calorieGoal));

  const isToday = selectedDate === todayStr();

  // Meals for selected date
  const meals = useMemo(() => allMeals.filter((m) => m.date === selectedDate), [allMeals, selectedDate]);

  // Totals
  const totals = useMemo(() => {
    const t = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    meals.forEach((m) => { t.calories += m.calories; t.protein += m.protein; t.carbs += m.carbs; t.fat += m.fat; });
    return t;
  }, [meals]);

  // Group by meal type
  const grouped = useMemo(() => {
    const g = {};
    MEAL_TYPES.forEach((mt) => { g[mt.id] = []; });
    meals.forEach((m) => { (g[m.type] || g['Snack']).push(m); });
    return g;
  }, [meals]);

  const addMeal = (meal) => setAllMeals((prev) => [{ ...meal, date: selectedDate }, ...prev]);
  const deleteMeal = (id) => setAllMeals((prev) => prev.filter((m) => m.id !== id));

  const saveGoal = () => {
    const v = Number(goalInput);
    if (v > 0) setCalorieGoal(v);
    setEditingGoal(false);
  };

  const calPct = calorieGoal > 0 ? Math.min((totals.calories / calorieGoal) * 100, 100) : 0;
  const calOver = totals.calories > calorieGoal;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            Diet Tracker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track nutrition and hit your daily goals.</p>
        </div>
        {/* Date picker */}
        <div className="flex items-center gap-2">
          <button onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d.toISOString().split('T')[0]); }}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-slate-500">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <input id="diet-date" type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="input-field !w-auto !py-1.5 !px-3 !text-sm" />
          <button onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d.toISOString().split('T')[0]); }}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-slate-500">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
          </button>
          {!isToday && (
            <button onClick={() => setSelectedDate(todayStr())} className="text-xs font-medium text-indigo-500 hover:text-indigo-600 px-2 py-1 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors">Today</button>
          )}
        </div>
      </div>

      {/* Daily Summary Card */}
      <div className="glass-card rounded-2xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {isToday ? "Today's Summary" : new Date(selectedDate + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </h3>
          <span className="text-xs text-slate-400 dark:text-slate-500">{meals.length} meal{meals.length !== 1 ? 's' : ''} logged</span>
        </div>

        {/* Calorie bar */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Calories</span>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold ${calOver ? 'text-red-500' : 'text-slate-700 dark:text-slate-200'}`}>
                {totals.calories} <span className="text-xs font-normal text-slate-400">/ {calorieGoal} kcal</span>
              </span>
              {editingGoal ? (
                <div className="flex items-center gap-1">
                  <input type="number" value={goalInput} onChange={(e) => setGoalInput(e.target.value)}
                    className="input-field !w-20 !py-1 !px-2 !text-xs" min="100" autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && saveGoal()} />
                  <button onClick={saveGoal} className="text-xs text-indigo-500 font-medium">Set</button>
                </div>
              ) : (
                <button onClick={() => { setGoalInput(String(calorieGoal)); setEditingGoal(true); }}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/5 transition-colors" title="Edit calorie goal">
                  <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
              )}
            </div>
          </div>
          <div className="h-3 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-700 ease-out ${calOver ? 'bg-gradient-to-r from-red-400 to-red-500' : 'bg-gradient-to-r from-emerald-400 to-green-500'}`}
              style={{ width: `${calPct}%` }} />
          </div>
        </div>

        {/* Macro rings */}
        <div className="flex justify-around">
          <MacroRing value={totals.calories} max={calorieGoal} label="Calories" color="#22c55e" unit=" kcal" />
          <MacroRing value={totals.protein} max={150} label="Protein" color="#3b82f6" unit="g" />
          <MacroRing value={totals.carbs} max={250} label="Carbs" color="#f59e0b" unit="g" />
          <MacroRing value={totals.fat} max={70} label="Fat" color="#ef4444" unit="g" />
        </div>
      </div>

      {/* Add meal */}
      <MealForm onAdd={addMeal} />

      {/* Meal list grouped by type */}
      {meals.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-green-500/10 flex items-center justify-center text-3xl">🍽️</div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">No meals logged</h3>
          <p className="text-sm text-slate-400 dark:text-slate-500">Click "Log Meal" to start tracking your nutrition{isToday ? ' today' : ' for this day'}.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {MEAL_TYPES.map((mt) => {
            const items = grouped[mt.id];
            if (items.length === 0) return null;
            const typeCals = items.reduce((s, m) => s + m.calories, 0);
            return (
              <div key={mt.id}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className={`text-sm font-semibold ${mt.color} flex items-center gap-1.5`}>
                    <span>{mt.emoji}</span> {mt.id}
                  </h4>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">{typeCals} kcal</span>
                </div>
                <div className="space-y-2 stagger-children">
                  {items.map((m) => <MealCard key={m.id} meal={m} onDelete={deleteMeal} />)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
