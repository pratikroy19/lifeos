import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Settings from './components/Settings';
import SearchOverlay from './components/SearchOverlay';
import Tasks from './components/Tasks';
import Leads from './components/Leads';
import Diet from './components/Diet';
import Finance from './components/Finance';
import Insights from './components/Insights';

const SECTIONS = {
  tasks: Tasks,
  leads: Leads,
  diet: Diet,
  finance: Finance,
  insights: Insights,
};

export default function App() {
  const [activeTab, setActiveTab] = useState('tasks');
  const [darkMode, setDarkMode] = useLocalStorage('lifeos_darkMode', true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settings] = useLocalStorage('lifeos_settings', { name: '', calorieGoal: 2000, monthlyBudget: 50000 });

  // Tab transition state
  const [displayedTab, setDisplayedTab] = useState(activeTab);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (activeTab !== displayedTab) {
      setTransitioning(true);
      const timer = setTimeout(() => {
        setDisplayedTab(activeTab);
        setTransitioning(false);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [activeTab, displayedTab]);

  // Keyboard shortcut: Cmd/Ctrl+K for search
  const handleKeyDown = useCallback((e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setSearchOpen((prev) => !prev);
    }
    if (e.key === 'Escape') {
      setSearchOpen(false);
      setSettingsOpen(false);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const ActiveSection = SECTIONS[displayedTab] || Tasks;

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onSearchOpen={() => setSearchOpen(true)}
        onSettingsOpen={() => setSettingsOpen(true)}
        userName={settings.name}
      />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <main className="pb-20 md:pb-0 lg:pl-64 min-h-screen transition-all duration-300 overflow-x-hidden">
        <div className="h-28" aria-hidden="true" />
        <div className="px-4 md:px-6 lg:px-8 pb-4 md:pb-6 lg:pb-8 max-w-7xl mx-auto">
          <div
            className={`transition-all duration-150 ease-in-out ${
              transitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
            }`}
          >
            <ActiveSection key={displayedTab} />
          </div>
        </div>
      </main>

      {/* Overlays */}
      <Settings open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={(tab) => setActiveTab(tab)}
      />
    </div>
  );
}
