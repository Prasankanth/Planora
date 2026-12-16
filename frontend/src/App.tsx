import { NavLink, Navigate, Route, Routes, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Library, Sparkles, Target, CalendarDays, ClipboardCheck, Zap, Layers, Timer, BarChart3, Bell, Settings, Moon, LogOut } from 'lucide-react';
import { useAuth } from './auth';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LibraryPage from './pages/Library';
import Nora from './pages/Nora';
import Predictor from './pages/Predictor';

// "live" = built in this starter. The rest are your next phases!
const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, live: true },
  { to: '/library', label: 'My Study Library', icon: Library, live: true },
  { to: '/nora', label: 'NORA AI', icon: Sparkles, live: true },
  { to: '/predictor', label: 'Question Predictor', icon: Target, live: true },
  { to: '#', label: 'Study Planner', icon: CalendarDays, live: false },
  { to: '#', label: 'Mock Tests', icon: ClipboardCheck, live: false },
  { to: '#', label: 'Quick Revision', icon: Zap, live: false },
  { to: '#', label: 'Flashcards', icon: Layers, live: false },
  { to: '#', label: 'Focus Mode', icon: Timer, live: false },
  { to: '#', label: 'Analytics', icon: BarChart3, live: false },
  { to: '#', label: 'Notifications', icon: Bell, live: false },
  { to: '#', label: 'Settings', icon: Settings, live: false },
];

function Layout() {
  const { name, logout } = useAuth();
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col bg-gradient-to-b from-brand to-purple p-4 text-white md:flex">
        <h1 className="mb-1 text-2xl font-extrabold tracking-tight">Planora</h1>
        <p className="mb-6 text-xs text-white/70">Plan Smarter. Learn Better. Score Higher.</p>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {nav.map((n) =>
            n.live ? (
              <NavLink key={n.label} to={n.to} end className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/25' : 'hover:bg-white/15'}`}>
                <n.icon size={18} /> {n.label}
              </NavLink>
            ) : (
              <div key={n.label} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/50">
                <n.icon size={18} /> {n.label}
                <span className="ml-auto rounded-full bg-white/20 px-2 text-[10px]">Soon</span>
              </div>
            )
          )}
        </nav>
        <button onClick={() => document.documentElement.classList.toggle('dark')} className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-white/15">
          <Moon size={16} /> Toggle dark mode
        </button>
        <button onClick={logout} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-white/15">
          <LogOut size={16} /> Logout ({name})
        </button>
      </aside>
      <main className="flex-1 overflow-x-hidden p-4 md:p-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}

function Protected() {
  const { name } = useAuth();
  return name ? <Layout /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/nora" element={<Nora />} />
        <Route path="/predictor" element={<Predictor />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
