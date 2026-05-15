import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Gift', 'Refund', 'Other Income'];
const EXPENSE_CATEGORIES = ['Food', 'Rent', 'Transport', 'Entertainment', 'Shopping', 'Utilities', 'Health', 'Education', 'Subscriptions', 'Other'];

const TYPE_CONFIG = {
  Income:  { emoji: '💰', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/20', dot: 'bg-emerald-400' },
  Expense: { emoji: '💸', color: 'text-red-600 dark:text-red-400',       bg: 'bg-red-50 dark:bg-red-500/10',           border: 'border-red-200 dark:border-red-500/20',       dot: 'bg-red-400' },
};

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function formatCurrency(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/* ===== Transaction Form ===== */
function TransactionForm({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: 'Expense', amount: '', category: 'Food', description: '', date: todayStr() });
  const up = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const cats = form.type === 'Income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  // Reset category when type changes
  const setType = (t) => {
    const newCats = t === 'Income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((f) => ({ ...f, type: t, category: newCats[0] }));
  };

  const submit = (e) => {
    e.preventDefault();
    const amt = Number(form.amount);
    if (!amt || amt <= 0) return;
    onAdd({
      id: generateId(),
      type: form.type,
      amount: amt,
      category: form.category,
      description: form.description.trim(),
      date: form.date || todayStr(),
      createdAt: new Date().toISOString(),
    });
    setForm({ type: 'Expense', amount: '', category: 'Food', description: '', date: todayStr() });
    setOpen(false);
  };

  if (!open) {
    return (
      <button id="add-transaction-btn" onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
        Add Transaction
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="glass-card rounded-2xl p-5 mb-6 animate-scale-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
          <span>💳</span> New Transaction
        </h3>
        <button type="button" onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
          <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Type toggle */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Type</label>
          <div className="flex gap-2">
            {['Income', 'Expense'].map((t) => {
              const cfg = TYPE_CONFIG[t];
              return (
                <button key={t} type="button" onClick={() => setType(t)}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all border flex items-center justify-center gap-2
                    ${form.type === t ? `${cfg.bg} ${cfg.color} ${cfg.border}` : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'}`}>
                  <span>{cfg.emoji}</span>{t}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Amount (₹)</label>
          <input id="txn-amount" type="number" min="0" step="0.01" value={form.amount} onChange={(e) => up('amount', e.target.value)} className="input-field" placeholder="0" autoFocus />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Category</label>
          <select id="txn-category" value={form.category} onChange={(e) => up('category', e.target.value)} className="input-field">
            {cats.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Description</label>
          <input id="txn-desc" type="text" value={form.description} onChange={(e) => up('description', e.target.value)} className="input-field" placeholder="What was this for?" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Date</label>
          <input id="txn-date" type="date" value={form.date} onChange={(e) => up('date', e.target.value)} className="input-field" />
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-white/5">
        <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">Cancel</button>
        <button type="submit" className="btn-primary" id="submit-txn-btn">Add Transaction</button>
      </div>
    </form>
  );
}

/* ===== Custom Tooltip ===== */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-lg p-3 !bg-white/95 dark:!bg-slate-800/95 shadow-lg border border-slate-200 dark:border-white/10 text-xs">
      <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

/* ===== Main Finance Component ===== */
export default function Finance() {
  const [transactions, setTransactions] = useLocalStorage('lifeos_finance', []);
  const [filterType, setFilterType] = useState('All');

  const addTxn = (txn) => setTransactions((prev) => [txn, ...prev]);
  const deleteTxn = (id) => setTransactions((prev) => prev.filter((t) => t.id !== id));

  // Totals
  const { totalIncome, totalExpense, balance } = useMemo(() => {
    let inc = 0, exp = 0;
    transactions.forEach((t) => { if (t.type === 'Income') inc += t.amount; else exp += t.amount; });
    return { totalIncome: inc, totalExpense: exp, balance: inc - exp };
  }, [transactions]);

  // Monthly chart data (last 6 months)
  const chartData = useMemo(() => {
    const months = {};
    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      months[key] = { month: label, Income: 0, Expense: 0 };
    }
    transactions.forEach((t) => {
      const key = t.date?.substring(0, 7);
      if (key && months[key]) {
        months[key][t.type] += t.amount;
      }
    });
    return Object.values(months);
  }, [transactions]);

  // Filtered & sorted transactions
  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filterType !== 'All') list = list.filter((t) => t.type === filterType);
    list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return list;
  }, [transactions, filterType]);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Finance Tracker
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track income, expenses, and your net balance.</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Income</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-lg border border-emerald-200 dark:border-emerald-500/20">💰</div>
          </div>
        </div>
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Expenses</p>
              <p className="text-xl font-bold text-red-600 dark:text-red-400 mt-0.5">{formatCurrency(totalExpense)}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center text-lg border border-red-200 dark:border-red-500/20">💸</div>
          </div>
        </div>
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Net Balance</p>
              <p className={`text-xl font-bold mt-0.5 ${balance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>{formatCurrency(balance)}</p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg border ${balance >= 0 ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'}`}>
              {balance >= 0 ? '📈' : '📉'}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Chart */}
      <div className="glass-card rounded-2xl p-5 mb-6">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Monthly Overview</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar dataKey="Income" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Add Transaction */}
      <TransactionForm onAdd={addTxn} />

      {/* Filter bar */}
      <div className="glass-card rounded-xl p-3 mb-6 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 mr-auto">
          <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="flex gap-1.5">
          {['All', 'Income', 'Expense'].map((t) => (
            <button key={t} onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                ${filterType === t
                  ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                  : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/20'}`}>
              {t === 'All' ? '📊' : TYPE_CONFIG[t].emoji} {t}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction List */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 flex items-center justify-center text-3xl">💳</div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">
            {transactions.length === 0 ? 'No transactions yet' : 'No matching transactions'}
          </h3>
          <p className="text-sm text-slate-400 dark:text-slate-500">
            {transactions.length === 0 ? 'Click "Add Transaction" to start tracking your finances.' : 'Try changing the filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2 stagger-children">
          {filtered.map((txn) => {
            const cfg = TYPE_CONFIG[txn.type];
            return (
              <div key={txn.id} className="glass-card rounded-xl p-4 animate-fade-in-up group">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0 border ${cfg.border} text-lg`}>
                    {cfg.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                        {txn.description || txn.category}
                      </h4>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                        {txn.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                      <span>{txn.category}</span>
                      <span>•</span>
                      <span>{formatDate(txn.date)}</span>
                    </div>
                  </div>
                  <p className={`text-sm font-bold flex-shrink-0 ${txn.type === 'Income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {txn.type === 'Income' ? '+' : '−'}{formatCurrency(txn.amount)}
                  </p>
                  <button onClick={() => deleteTxn(txn.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 flex-shrink-0">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
