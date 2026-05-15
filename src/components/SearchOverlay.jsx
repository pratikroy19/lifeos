import { useState, useMemo } from 'react';

function readLS(key, fallback = []) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const TYPE_ICONS = {
  task: { emoji: '📋', label: 'Task', bg: 'bg-indigo-50 dark:bg-indigo-500/10', border: 'border-indigo-200 dark:border-indigo-500/20' },
  lead: { emoji: '👤', label: 'Lead', bg: 'bg-purple-50 dark:bg-purple-500/10', border: 'border-purple-200 dark:border-purple-500/20' },
  transaction: { emoji: '💳', label: 'Transaction', bg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-200 dark:border-amber-500/20' },
};

export default function SearchOverlay({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim() || query.length < 2) return [];
    const q = query.toLowerCase();
    const items = [];

    // Search tasks
    readLS('lifeos_tasks').forEach((t) => {
      if (t.title?.toLowerCase().includes(q) || t.category?.toLowerCase().includes(q)) {
        items.push({ type: 'task', tab: 'tasks', title: t.title, sub: `${t.priority} · ${t.category}${t.dueDate ? ' · Due ' + formatDate(t.dueDate) : ''}`, status: t.status });
      }
    });

    // Search leads
    readLS('lifeos_leads').forEach((l) => {
      if (l.name?.toLowerCase().includes(q) || l.company?.toLowerCase().includes(q) || l.email?.toLowerCase().includes(q)) {
        items.push({ type: 'lead', tab: 'leads', title: l.name, sub: `${l.company || 'No company'} · ${l.status}` });
      }
    });

    // Search transactions
    readLS('lifeos_finance').forEach((t) => {
      if (t.description?.toLowerCase().includes(q) || t.category?.toLowerCase().includes(q)) {
        const sign = t.type === 'Income' ? '+' : '−';
        items.push({ type: 'transaction', tab: 'finance', title: t.description || t.category, sub: `${sign}₹${t.amount} · ${t.category} · ${formatDate(t.date)}` });
      }
    });

    return items.slice(0, 15);
  }, [query]);

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 left-0 right-0 z-[70] flex justify-center pt-[15vh] px-4">
        <div className="w-full max-w-lg glass-card rounded-2xl overflow-hidden animate-scale-in shadow-2xl">
          {/* Search input */}
          <div className="flex items-center gap-3 p-4 border-b border-slate-200/50 dark:border-white/5">
            <svg className="w-5 h-5 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input
              type="text" value={query} onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
              placeholder="Search tasks, leads, transactions..." autoFocus
            />
            <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-medium text-slate-400 border border-slate-200 dark:border-white/10">ESC</kbd>
          </div>

          {/* Results */}
          <div className="max-h-80 overflow-y-auto">
            {query.length >= 2 && results.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-400 dark:text-slate-500">No results for "{query}"</p>
              </div>
            )}
            {results.map((r, i) => {
              const cfg = TYPE_ICONS[r.type];
              return (
                <button key={i} onClick={() => { onNavigate(r.tab); onClose(); setQuery(''); }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-left border-b border-slate-100 dark:border-white/[0.03] last:border-b-0">
                  <div className={`w-8 h-8 rounded-lg ${cfg.bg} flex items-center justify-center flex-shrink-0 border ${cfg.border} text-sm`}>
                    {cfg.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{r.title}</p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">{r.sub}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${cfg.bg} border ${cfg.border} text-slate-500 dark:text-slate-400 flex-shrink-0`}>{cfg.label}</span>
                </button>
              );
            })}
          </div>

          {query.length < 2 && (
            <div className="p-6 text-center">
              <p className="text-xs text-slate-400 dark:text-slate-500">Type at least 2 characters to search</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
