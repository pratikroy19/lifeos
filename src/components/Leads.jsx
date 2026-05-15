import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const STATUS_CONFIG = {
  'New':         { color: 'bg-blue-500',    text: 'text-blue-600 dark:text-blue-400',    lightBg: 'bg-blue-50 dark:bg-blue-500/10',    border: 'border-blue-200 dark:border-blue-500/20',    dot: 'bg-blue-400',    emoji: '🆕' },
  'Contacted':   { color: 'bg-amber-500',   text: 'text-amber-600 dark:text-amber-400',  lightBg: 'bg-amber-50 dark:bg-amber-500/10',  border: 'border-amber-200 dark:border-amber-500/20',  dot: 'bg-amber-400',  emoji: '📞' },
  'Qualified':   { color: 'bg-purple-500',  text: 'text-purple-600 dark:text-purple-400', lightBg: 'bg-purple-50 dark:bg-purple-500/10', border: 'border-purple-200 dark:border-purple-500/20', dot: 'bg-purple-400', emoji: '⭐' },
  'Closed Won':  { color: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', lightBg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/20', dot: 'bg-emerald-400', emoji: '🎉' },
  'Closed Lost': { color: 'bg-red-500',     text: 'text-red-600 dark:text-red-400',      lightBg: 'bg-red-50 dark:bg-red-500/10',      border: 'border-red-200 dark:border-red-500/20',      dot: 'bg-red-400',    emoji: '❌' },
};

const ALL_STATUSES = Object.keys(STATUS_CONFIG);

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date(new Date().toDateString());
}

/* ===== Lead Form (Add / Edit) ===== */
function LeadForm({ lead, onSave, onCancel }) {
  const [form, setForm] = useState(lead || {
    name: '', company: '', phone: '', email: '',
    status: 'New', notes: '', followUpDate: '',
  });

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...form,
      id: form.id || generateId(),
      name: form.name.trim(),
      company: form.company.trim(),
      createdAt: form.createdAt || new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 mb-6 animate-scale-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          {lead ? 'Edit Lead' : 'New Lead'}
        </h3>
        <button type="button" onClick={onCancel} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
          <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Name *</label>
          <input id="lead-name" type="text" value={form.name} onChange={(e) => update('name', e.target.value)} className="input-field" placeholder="Contact name" autoFocus />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Company</label>
          <input id="lead-company" type="text" value={form.company} onChange={(e) => update('company', e.target.value)} className="input-field" placeholder="Company name" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Phone</label>
          <input id="lead-phone" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input-field" placeholder="+1 (555) 000-0000" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Email</label>
          <input id="lead-email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field" placeholder="email@company.com" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Status</label>
          <select id="lead-status" value={form.status} onChange={(e) => update('status', e.target.value)} className="input-field">
            {ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_CONFIG[s].emoji} {s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Next Follow-up</label>
          <input id="lead-followup" type="date" value={form.followUpDate} onChange={(e) => update('followUpDate', e.target.value)} className="input-field" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Notes</label>
          <textarea id="lead-notes" value={form.notes} onChange={(e) => update('notes', e.target.value)} className="input-field min-h-[72px] resize-y" placeholder="Notes about this lead..." />
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-white/5">
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">Cancel</button>
        <button type="submit" className="btn-primary" id="submit-lead-btn">{lead ? 'Save Changes' : 'Add Lead'}</button>
      </div>
    </form>
  );
}

/* ===== Lead Card ===== */
function LeadCard({ lead, onEdit, onDelete }) {
  const st = STATUS_CONFIG[lead.status] || STATUS_CONFIG['New'];
  const overdue = isOverdue(lead.followUpDate) && !['Closed Won', 'Closed Lost'].includes(lead.status);

  return (
    <div className="glass-card rounded-xl p-4 animate-fade-in-up group">
      {/* Top row: name + actions */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Avatar */}
          <div className={`w-10 h-10 rounded-xl ${st.lightBg} flex items-center justify-center flex-shrink-0 border ${st.border}`}>
            <span className="text-base font-bold" style={{ lineHeight: 1 }}>
              {lead.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-white truncate">{lead.name}</h4>
            {lead.company && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{lead.company}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button onClick={() => onEdit(lead)} className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-500 transition-all" title="Edit">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button onClick={() => onDelete(lead.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all" title="Delete">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>

      {/* Status badge */}
      <div className="mb-3">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${st.lightBg} ${st.text} border ${st.border}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
          {lead.status}
        </span>
      </div>

      {/* Contact info */}
      <div className="space-y-1.5 mb-3">
        {lead.email && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            <span className="truncate">{lead.email}</span>
          </div>
        )}
        {lead.phone && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            <span>{lead.phone}</span>
          </div>
        )}
      </div>

      {/* Notes */}
      {lead.notes && (
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-3 line-clamp-2 leading-relaxed italic">"{lead.notes}"</p>
      )}

      {/* Follow-up date */}
      {lead.followUpDate && (
        <div className={`flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-md border w-fit
          ${overdue
            ? 'bg-red-50 dark:bg-red-500/10 text-red-500 border-red-200 dark:border-red-500/20'
            : 'bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/10'
          }`}>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          Follow-up: {formatDate(lead.followUpDate)}
          {overdue && ' (overdue)'}
        </div>
      )}
    </div>
  );
}

/* ===== Stats Bar ===== */
function StatsBar({ leads }) {
  const stats = [
    { label: 'Total Leads', value: leads.length, emoji: '👥', color: 'text-slate-600 dark:text-slate-300' },
    { label: 'Active', value: leads.filter((l) => !['Closed Won', 'Closed Lost'].includes(l.status)).length, emoji: '🔥', color: 'text-amber-600 dark:text-amber-400' },
    { label: 'Won', value: leads.filter((l) => l.status === 'Closed Won').length, emoji: '🎉', color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Follow-ups Due', value: leads.filter((l) => isOverdue(l.followUpDate) && !['Closed Won', 'Closed Lost'].includes(l.status)).length, emoji: '⏰', color: 'text-red-600 dark:text-red-400' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {stats.map((s) => (
        <div key={s.label} className="glass-card rounded-xl p-3.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">{s.label}</p>
              <p className={`text-xl font-bold mt-0.5 ${s.color}`}>{s.value}</p>
            </div>
            <span className="text-xl">{s.emoji}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ===== Main Leads Component ===== */
export default function Leads() {
  const [leads, setLeads] = useLocalStorage('lifeos_leads', []);
  const [showForm, setShowForm] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortByFollowUp, setSortByFollowUp] = useState(true);

  const saveLead = (lead) => {
    setLeads((prev) => {
      const exists = prev.find((l) => l.id === lead.id);
      if (exists) return prev.map((l) => l.id === lead.id ? lead : l);
      return [lead, ...prev];
    });
    setShowForm(false);
    setEditingLead(null);
  };

  const deleteLead = (id) => setLeads((prev) => prev.filter((l) => l.id !== id));

  const startEdit = (lead) => {
    setEditingLead(lead);
    setShowForm(true);
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingLead(null);
  };

  const filteredLeads = useMemo(() => {
    let result = [...leads];
    if (filterStatus !== 'All') result = result.filter((l) => l.status === filterStatus);
    if (sortByFollowUp) {
      result.sort((a, b) => {
        if (!a.followUpDate && !b.followUpDate) return 0;
        if (!a.followUpDate) return 1;
        if (!b.followUpDate) return -1;
        return new Date(a.followUpDate) - new Date(b.followUpDate);
      });
    }
    return result;
  }, [leads, filterStatus, sortByFollowUp]);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Lead Management
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track contacts through your sales pipeline.</p>
      </div>

      {/* Stats */}
      <StatsBar leads={leads} />

      {/* Add button / Form */}
      {showForm ? (
        <LeadForm lead={editingLead} onSave={saveLead} onCancel={cancelForm} />
      ) : (
        <button id="add-lead-btn" onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 mb-6">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          Add New Lead
        </button>
      )}

      {/* Filter / Sort Bar */}
      <div className="glass-card rounded-xl p-3 mb-6 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 mr-auto">
          <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{filteredLeads.length} lead{filteredLeads.length !== 1 ? 's' : ''}</span>
        </div>

        <select id="filter-lead-status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field !w-auto !py-1.5 !px-3 !text-xs !rounded-lg">
          <option value="All">All Statuses</option>
          {ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_CONFIG[s].emoji} {s}</option>)}
        </select>

        <button
          id="sort-followup-btn"
          onClick={() => setSortByFollowUp(!sortByFollowUp)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
            ${sortByFollowUp
              ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
              : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
            }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" /></svg>
          Follow-up Date
        </button>

        {filterStatus !== 'All' && (
          <button onClick={() => setFilterStatus('All')} className="text-xs font-medium text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Clear</button>
        )}
      </div>

      {/* Card Grid */}
      {filteredLeads.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">
            {leads.length === 0 ? 'No leads yet' : 'No matching leads'}
          </h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-md mx-auto">
            {leads.length === 0 ? 'Click "Add New Lead" to start building your pipeline.' : 'Try adjusting your filters.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 stagger-children">
          {filteredLeads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} onEdit={startEdit} onDelete={deleteLead} />
          ))}
        </div>
      )}
    </div>
  );
}
