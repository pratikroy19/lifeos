import { useState, useRef } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const LS_KEYS = ['lifeos_tasks', 'lifeos_leads', 'lifeos_diet', 'lifeos_diet_goal', 'lifeos_finance', 'lifeos_settings', 'lifeos_darkMode'];

export default function Settings({ open, onClose }) {
  const [settings, setSettings] = useLocalStorage('lifeos_settings', { name: '', calorieGoal: 2000, monthlyBudget: 50000 });
  const [form, setForm] = useState({ ...settings });
  const fileRef = useRef(null);

  if (!open) return null;

  const up = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = () => {
    setSettings({
      name: form.name.trim(),
      calorieGoal: Number(form.calorieGoal) || 2000,
      monthlyBudget: Number(form.monthlyBudget) || 50000,
    });
    // Sync calorie goal to diet module's key
    try { localStorage.setItem('lifeos_diet_goal', JSON.stringify(Number(form.calorieGoal) || 2000)); } catch {}
    onClose();
  };

  const exportData = () => {
    const data = {};
    LS_KEYS.forEach((k) => { try { data[k] = JSON.parse(localStorage.getItem(k)); } catch {} });
    data._exportDate = new Date().toISOString();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeos-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        LS_KEYS.forEach((k) => {
          if (data[k] !== undefined) localStorage.setItem(k, JSON.stringify(data[k]));
        });
        window.location.reload();
      } catch {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md glass border-l border-slate-200/30 dark:border-white/5 animate-slide-in-right overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><circle cx="12" cy="12" r="3" /></svg>
              Settings
            </h2>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Profile */}
          <div className="space-y-4 mb-8">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Profile</h3>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Your Name</label>
              <input type="text" value={form.name} onChange={(e) => up('name', e.target.value)} className="input-field" placeholder="Enter your name" />
            </div>
          </div>

          {/* Goals */}
          <div className="space-y-4 mb-8">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Goals</h3>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Daily Calorie Goal (kcal)</label>
              <input type="number" min="500" value={form.calorieGoal} onChange={(e) => up('calorieGoal', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Monthly Budget (₹)</label>
              <input type="number" min="0" value={form.monthlyBudget} onChange={(e) => up('monthlyBudget', e.target.value)} className="input-field" />
            </div>
          </div>

          <button onClick={save} className="btn-primary w-full mb-8">Save Settings</button>

          {/* Data Management */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Data Management</h3>
            <button onClick={exportData} className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-left">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Export Backup</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Download all data as JSON</p>
              </div>
            </button>
            <button onClick={() => fileRef.current?.click()} className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-left">
              <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Import Backup</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Restore from JSON file</p>
              </div>
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={importData} className="hidden" />
          </div>
        </div>
      </div>
    </>
  );
}
