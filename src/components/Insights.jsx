import { useMemo } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Legend,
} from 'recharts';

function readLS(key, fallback = []) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

function todayStr() { return new Date().toISOString().split('T')[0]; }

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

const COLORS = ['#6366f1', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899'];

/* ===== Stat Card ===== */
function StatCard({ label, value, sub, emoji, color = 'text-slate-700 dark:text-slate-200' }) {
  return (
    <div className="glass-card rounded-xl p-4 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">{label}</p>
          <p className={`text-xl font-bold mt-0.5 ${color}`}>{value}</p>
          {sub && <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>}
        </div>
        <span className="text-2xl">{emoji}</span>
      </div>
    </div>
  );
}

/* ===== Daily Score Ring ===== */
function ScoreRing({ score }) {
  const r = 54, c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color = score >= 75 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-white/5" />
          <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={offset} className="transition-all duration-1000 ease-out" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{score}</span>
          <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">/ 100</span>
        </div>
      </div>
      <p className="text-sm font-semibold mt-2 text-slate-600 dark:text-slate-300">Daily Score</p>
      <p className="text-[11px] text-slate-400 dark:text-slate-500">
        {score >= 75 ? '🔥 Great day!' : score >= 50 ? '👍 Decent progress' : '💪 Keep pushing'}
      </p>
    </div>
  );
}

/* ===== Custom Tooltip ===== */
function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-lg p-2.5 !bg-white/95 dark:!bg-slate-800/95 shadow-lg border border-slate-200 dark:border-white/10 text-xs">
      {label && <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }} className="font-medium">{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

/* ===== Main Insights Component ===== */
export default function Insights() {
  const data = useMemo(() => {
    const tasks = readLS('lifeos_tasks');
    const leads = readLS('lifeos_leads');
    const meals = readLS('lifeos_diet');
    const txns = readLS('lifeos_finance');
    const calGoal = readLS('lifeos_diet_goal', 2000);
    const today = todayStr();

    // --- Tasks ---
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter((t) => t.completed).length;
    const taskPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const todayTasks = tasks.filter((t) => t.dueDate === today);
    const todayDone = todayTasks.filter((t) => t.completed).length;

    const taskDonut = [
      { name: 'Done', value: doneTasks || 0 },
      { name: 'Remaining', value: Math.max(totalTasks - doneTasks, 0) || 0 },
    ];

    // --- Leads ---
    const statusOrder = ['New', 'Contacted', 'Qualified', 'Closed Won', 'Closed Lost'];
    const leadFunnel = statusOrder.map((s) => ({
      status: s,
      count: leads.filter((l) => l.status === s).length,
    }));
    const activeLeads = leads.filter((l) => !['Closed Won', 'Closed Lost'].includes(l.status)).length;
    const wonLeads = leads.filter((l) => l.status === 'Closed Won').length;

    // --- Diet (weekly calorie trend) ---
    const weekDays = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayCals = meals.filter((m) => m.date === ds).reduce((s, m) => s + (m.calories || 0), 0);
      weekDays.push({ day: label, calories: dayCals, goal: calGoal });
    }
    const todayMeals = meals.filter((m) => m.date === today).length;
    const todayCals = meals.filter((m) => m.date === today).reduce((s, m) => s + (m.calories || 0), 0);

    // --- Finance (current month) ---
    const now = new Date();
    const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthTxns = txns.filter((t) => t.date?.startsWith(curMonth));
    const monthInc = monthTxns.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const monthExp = monthTxns.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
    const financeChart = [{ name: 'Income', value: monthInc }, { name: 'Expense', value: monthExp }];
    const totalInc = txns.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const totalExp = txns.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);

    // --- Daily Score ---
    let score = 0;
    // Tasks: up to 40 pts
    if (todayTasks.length > 0) {
      score += Math.round((todayDone / todayTasks.length) * 40);
    } else if (doneTasks > 0) {
      score += 20; // partial credit if no tasks due today but have completed tasks
    }
    // Meals: up to 30 pts (at least 3 meals = full)
    score += Math.min(todayMeals, 3) * 10;
    // Finance: 30 pts if not overspending this month
    if (monthExp <= monthInc || monthInc === 0) score += 30;
    else score += Math.max(0, Math.round(30 * (1 - (monthExp - monthInc) / monthInc)));
    score = Math.min(100, Math.max(0, score));

    return {
      totalTasks, doneTasks, taskPct, taskDonut,
      leadFunnel, activeLeads, wonLeads, totalLeads: leads.length,
      weekDays, todayMeals, todayCals, calGoal,
      monthInc, monthExp, financeChart, totalInc, totalExp,
      score,
    };
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Insights Dashboard
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your cross-module performance at a glance.</p>
      </div>

      {/* Daily Score + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
        <div className="lg:col-span-1 glass-card rounded-2xl p-5 flex items-center justify-center">
          <ScoreRing score={data.score} />
        </div>
        <div className="lg:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-3 stagger-children">
          <StatCard label="Tasks Done" value={`${data.doneTasks}/${data.totalTasks}`} sub={`${data.taskPct}% complete`} emoji="✅" color="text-emerald-600 dark:text-emerald-400" />
          <StatCard label="Active Leads" value={data.activeLeads} sub={`${data.wonLeads} won of ${data.totalLeads}`} emoji="🎯" color="text-blue-600 dark:text-blue-400" />
          <StatCard label="Today's Calories" value={`${data.todayCals}`} sub={`${data.todayMeals} meals · Goal: ${data.calGoal}`} emoji="🔥" color="text-amber-600 dark:text-amber-400" />
          <StatCard label="Month Balance" value={fmt(data.monthInc - data.monthExp)} sub={`Inc ${fmt(data.monthInc)} · Exp ${fmt(data.monthExp)}`} emoji="💰"
            color={data.monthInc - data.monthExp >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'} />
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Tasks Donut */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Task Completion</h3>
          {data.totalTasks === 0 ? (
            <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-8">No tasks yet</p>
          ) : (
            <div className="h-52 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.taskDonut} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value" startAngle={90} endAngle={-270}>
                    <Cell fill="#22c55e" />
                    <Cell fill="rgba(148,163,184,0.15)" />
                  </Pie>
                  <Tooltip content={<ChartTip />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Lead Funnel */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Lead Funnel</h3>
          {data.totalLeads === 0 ? (
            <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-8">No leads yet</p>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.leadFunnel} layout="vertical" barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="status" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={85} />
                  <Tooltip content={<ChartTip />} />
                  <Bar dataKey="count" name="Leads" radius={[0, 6, 6, 0]}>
                    {data.leadFunnel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Weekly Calorie Trend */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Weekly Calorie Trend</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.weekDays}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="calories" name="Calories" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4, fill: '#f59e0b' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="goal" name="Goal" stroke="rgba(148,163,184,0.4)" strokeWidth={1.5} strokeDasharray="6 3" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Income vs Expense */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">This Month — Income vs Expense</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.financeChart} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="value" name="Amount" radius={[6, 6, 0, 0]} barSize={48}>
                  <Cell fill="#22c55e" />
                  <Cell fill="#ef4444" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
