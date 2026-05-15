import { useEffect } from 'react';

const SunIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const MoonIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getTodayStr() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export default function Header({ darkMode, setDarkMode, sidebarOpen, setSidebarOpen, onSearchOpen, onSettingsOpen, userName }) {
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  const greeting = getGreeting();
  const displayName = userName || 'there';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 glass border-b border-slate-200/30 dark:border-white/5">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        {/* Left: Hamburger + Logo + Greeting */}
        <div className="flex items-center gap-3">
          <button
            id="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden md:block lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            aria-label="Toggle sidebar"
          >
            <svg className="w-5 h-5 text-slate-600 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d={sidebarOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center shadow-md shadow-indigo-500/20">
              <span className="text-white font-bold text-sm">L</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                {greeting}, <span className="gradient-text">{displayName}</span>
              </h1>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-none">
                {getTodayStr()}
              </p>
            </div>
            <div className="sm:hidden">
              <h1 className="text-lg font-bold gradient-text leading-tight">LifeOS</h1>
            </div>
          </div>
        </div>

        {/* Right: Search + Theme + Settings */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button
            id="search-btn"
            onClick={onSearchOpen}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200/60 dark:border-white/10
                       bg-white/50 dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10
                       transition-all duration-200 group"
            aria-label="Search"
          >
            <svg className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="hidden md:inline text-xs text-slate-400 dark:text-slate-500">Search...</span>
            <kbd className="hidden lg:inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-400 border border-slate-200 dark:border-white/10">⌘K</kbd>
          </button>

          {/* Theme Toggle */}
          <button
            id="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            className="relative p-2.5 rounded-xl border border-slate-200/60 dark:border-white/10
                       bg-white/50 dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10
                       transition-all duration-300 group"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <div className="relative w-5 h-5 overflow-hidden">
              <div className={`absolute inset-0 transition-all duration-500 ${darkMode ? 'rotate-0 opacity-100' : 'rotate-90 opacity-0'}`}>
                <MoonIcon />
              </div>
              <div className={`absolute inset-0 transition-all duration-500 ${darkMode ? '-rotate-90 opacity-0' : 'rotate-0 opacity-100'}`}>
                <SunIcon />
              </div>
            </div>
          </button>

          {/* Settings */}
          <button
            id="settings-btn"
            onClick={onSettingsOpen}
            className="p-2.5 rounded-xl border border-slate-200/60 dark:border-white/10
                       bg-white/50 dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10
                       transition-all duration-300 group"
            aria-label="Settings"
          >
            <svg className="w-5 h-5 text-slate-500 dark:text-slate-400 group-hover:text-indigo-500 transition-colors group-hover:rotate-90 duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
