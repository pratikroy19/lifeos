import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const PRIORITY_CONFIG = {
  High: { color: 'bg-red-500', text: 'text-red-500', lightBg: 'bg-red-50 dark:bg-red-500/10', border: 'border-red-200 dark:border-red-500/20', dot: 'bg-red-400' },
  Medium: { color: 'bg-amber-500', text: 'text-amber-500', lightBg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-200 dark:border-amber-500/20', dot: 'bg-amber-400' },
  Low: { color: 'bg-emerald-500', text: 'text-emerald-500', lightBg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/20', dot: 'bg-emerald-400' },
};

const STATUSES = [
  { id: 'todo', label: 'To Do', emoji: '📋', gradient: 'from-slate-500/10 to-slate-600/10', headerColor: 'text-slate-600 dark:text-slate-300' },
  { id: 'inprogress', label: 'In Progress', emoji: '⚡', gradient: 'from-amber-500/10 to-orange-500/10', headerColor: 'text-amber-600 dark:text-amber-400' },
  { id: 'done', label: 'Done', emoji: '✅', gradient: 'from-emerald-500/10 to-green-500/10', headerColor: 'text-emerald-600 dark:text-emerald-400' },
];

const DEFAULT_CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Finance', 'Other'];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/* ===== Add Task Form ===== */
function AddTaskForm({ onAdd, categories }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('Work');
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      id: generateId(),
      title: title.trim(),
      priority,
      dueDate: dueDate || null,
      category,
      status: 'todo',
      completed: false,
      createdAt: new Date().toISOString(),
    });

    setTitle('');
    setPriority('Medium');
    setDueDate('');
    setCategory('Work');
    setIsOpen(false);
  };

  return (
    <div className="mb-6">
      {!isOpen ? (
        <button
          id="add-task-btn"
          onClick={() => setIsOpen(true)}
          className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add New Task
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 animate-scale-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New Task
            </h3>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <input
                id="task-title-input"
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Priority</label>
              <div className="flex gap-2">
                {['High', 'Medium', 'Low'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 border
                      ${priority === p
                        ? `${PRIORITY_CONFIG[p].lightBg} ${PRIORITY_CONFIG[p].text} ${PRIORITY_CONFIG[p].border}`
                        : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Due Date</label>
              <input
                id="task-due-date-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Category</label>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-all duration-200 border
                      ${category === c
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                        : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-white/5">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400
                         hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" id="submit-task-btn">
              Add Task
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* ===== Task Card ===== */
function TaskCard({ task, onToggle, onDelete, onStatusChange }) {
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;
  const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date(new Date().toDateString());

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className={`glass-card rounded-xl p-4 animate-fade-in-up ${task.completed ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200
            ${task.completed
              ? 'bg-emerald-500 border-emerald-500'
              : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400 dark:hover:border-indigo-400'
            }`}
          aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {task.completed && (
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium leading-snug ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'}`}>
            {task.title}
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-2">
            {/* Priority badge */}
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${priority.lightBg} ${priority.text} border ${priority.border}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
              {task.priority}
            </span>

            {/* Category */}
            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10">
              {task.category}
            </span>

            {/* Due date */}
            {task.dueDate && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border
                ${isOverdue
                  ? 'bg-red-50 dark:bg-red-500/10 text-red-500 border-red-200 dark:border-red-500/20'
                  : 'bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/10'
                }`}>
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {formatDate(task.dueDate)}
                {isOverdue && ' (overdue)'}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Status cycle button */}
          {task.status !== 'done' && (
            <button
              onClick={() => {
                const next = task.status === 'todo' ? 'inprogress' : 'done';
                onStatusChange(task.id, next);
              }}
              className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-500 transition-all"
              title={task.status === 'todo' ? 'Move to In Progress' : 'Move to Done'}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          )}

          {/* Delete */}
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all"
            title="Delete task"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===== Filter Bar ===== */
function FilterBar({ filterPriority, setFilterPriority, filterCategory, setFilterCategory, categories, taskCount }) {
  return (
    <div className="glass-card rounded-xl p-3 mb-6 flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 mr-auto">
        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {taskCount} task{taskCount !== 1 ? 's' : ''}
        </span>
      </div>

      <select
        id="filter-priority"
        value={filterPriority}
        onChange={(e) => setFilterPriority(e.target.value)}
        className="input-field !w-auto !py-1.5 !px-3 !text-xs !rounded-lg"
      >
        <option value="All">All Priorities</option>
        <option value="High">🔴 High</option>
        <option value="Medium">🟡 Medium</option>
        <option value="Low">🟢 Low</option>
      </select>

      <select
        id="filter-category"
        value={filterCategory}
        onChange={(e) => setFilterCategory(e.target.value)}
        className="input-field !w-auto !py-1.5 !px-3 !text-xs !rounded-lg"
      >
        <option value="All">All Categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      {(filterPriority !== 'All' || filterCategory !== 'All') && (
        <button
          onClick={() => { setFilterPriority('All'); setFilterCategory('All'); }}
          className="text-xs font-medium text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          Clear
        </button>
      )}
    </div>
  );
}

/* ===== Kanban Column ===== */
function KanbanColumn({ status, tasks, onToggle, onDelete, onStatusChange }) {
  return (
    <div className="flex-1 min-w-0">
      {/* Column header */}
      <div className={`flex items-center justify-between mb-3 p-3 rounded-xl bg-gradient-to-r ${status.gradient}`}>
        <div className="flex items-center gap-2">
          <span className="text-base">{status.emoji}</span>
          <h3 className={`text-sm font-bold ${status.headerColor}`}>{status.label}</h3>
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white/50 dark:bg-white/10 ${status.headerColor}`}>
          {tasks.length}
        </span>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-2.5 stagger-children">
        {tasks.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-xs text-slate-400 dark:text-slate-500">No tasks here</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={onToggle}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </div>
  );
}

/* ===== Stats Bar ===== */
function StatsBar({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const high = tasks.filter((t) => t.priority === 'High' && !t.completed).length;
  const overdue = tasks.filter((t) => t.dueDate && !t.completed && new Date(t.dueDate) < new Date(new Date().toDateString())).length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const stats = [
    { label: 'Total', value: total, icon: '📋', color: 'text-slate-600 dark:text-slate-300' },
    { label: 'Completed', value: `${completed}/${total}`, icon: '✅', color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'High Priority', value: high, icon: '🔴', color: 'text-red-600 dark:text-red-400' },
    { label: 'Overdue', value: overdue, icon: '⏰', color: overdue > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-300' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {stats.map((stat) => (
        <div key={stat.label} className="glass-card rounded-xl p-3.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">{stat.label}</p>
              <p className={`text-xl font-bold mt-0.5 ${stat.color}`}>{stat.value}</p>
            </div>
            <span className="text-xl">{stat.icon}</span>
          </div>
          {stat.label === 'Completed' && (
            <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-500 transition-all duration-700 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ===== Main Tasks Component ===== */
export default function Tasks() {
  const [tasks, setTasks] = useLocalStorage('lifeos_tasks', []);
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');

  // Get unique categories from tasks + defaults
  const categories = useMemo(() => {
    const taskCategories = tasks.map((t) => t.category);
    return [...new Set([...DEFAULT_CATEGORIES, ...taskCategories])];
  }, [tasks]);

  // Handlers
  const addTask = (task) => setTasks((prev) => [task, ...prev]);

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, completed: !t.completed, status: !t.completed ? 'done' : 'todo' }
          : t
      )
    );
  };

  const deleteTask = (id) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const changeStatus = (id, status) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status, completed: status === 'done' }
          : t
      )
    );
  };

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filterPriority !== 'All' && t.priority !== filterPriority) return false;
      if (filterCategory !== 'All' && t.category !== filterCategory) return false;
      return true;
    });
  }, [tasks, filterPriority, filterCategory]);

  // Group by status
  const groupedTasks = useMemo(() => {
    const groups = {};
    STATUSES.forEach((s) => { groups[s.id] = []; });
    filteredTasks.forEach((t) => {
      const bucket = groups[t.status] || groups['todo'];
      bucket.push(t);
    });
    return groups;
  }, [filteredTasks]);

  return (
    <div>
      {/* Page header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Task Manager
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Organize, prioritize, and track your tasks across your workflow.</p>
      </div>

      {/* Stats */}
      <StatsBar tasks={tasks} />

      {/* Add Task + Filters */}
      <AddTaskForm onAdd={addTask} categories={categories} />
      <FilterBar
        filterPriority={filterPriority}
        setFilterPriority={setFilterPriority}
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        categories={categories}
        taskCount={filteredTasks.length}
      />

      {/* Kanban Board */}
      <div className="flex flex-col lg:flex-row gap-5">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status.id}
            status={status}
            tasks={groupedTasks[status.id]}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onStatusChange={changeStatus}
          />
        ))}
      </div>
    </div>
  );
}
