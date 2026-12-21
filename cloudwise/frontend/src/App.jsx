import { useState } from 'react';
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  ShieldCheck,
  Calculator,
  Activity,
  BookOpen,
  Info,
  Menu,
  X,
  Cloud,
  LogOut,
  Lock
} from 'lucide-react';
import Dashboard from './pages/Dashboard.jsx';
import ServiceAdvisor from './pages/ServiceAdvisor.jsx';
import DeploymentAdvisor from './pages/DeploymentAdvisor.jsx';
import CostCalculator from './pages/CostCalculator.jsx';
import AutoScaling from './pages/AutoScaling.jsx';
import CloudConcepts from './pages/CloudConcepts.jsx';
import About from './pages/About.jsx';
import Login from './pages/Login.jsx';
import Admin from './pages/Admin.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './state/AuthContext.jsx';

const NAV = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/service-advisor', 'Service Model Advisor', Layers],
  ['/deployment-advisor', 'Deployment Model Advisor', ShieldCheck],
  ['/cost-calculator', 'Cloud Cost Calculator', Calculator],
  ['/auto-scaling', 'Auto-Scaling Simulator', Activity],
  ['/concepts', 'Cloud Computing Concepts', BookOpen],
  ['/about', 'About Project', Info]
];

function AppShell() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen md:flex">
      <button
        aria-label="Toggle menu"
        className="md:hidden fixed top-3 left-3 z-30 p-2 rounded-lg bg-white shadow"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <aside
        className={`fixed md:static z-20 inset-y-0 left-0 w-64 bg-indigo-950 text-indigo-100 p-4 flex flex-col justify-between transition-transform ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-xl mb-6 mt-10 md:mt-2">
            <Cloud /> CloudWise
          </div>
          <nav className="space-y-1">
            {NAV.map(([to, label, Icon]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-violet-600 text-white' : 'hover:bg-indigo-900'}`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-violet-600 text-white' : 'hover:bg-indigo-900'}`
                }
              >
                <Lock size={18} />
                Admin Controls
              </NavLink>
            )}
          </nav>
        </div>

        <div className="mt-6 pt-4 border-t border-indigo-800/80 space-y-3">
          {user && (
            <div className="px-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-white truncate">{user.name}</span>
                <span className="shrink-0 rounded bg-violet-600/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  {user.role}
                </span>
              </div>
              <div className="text-xs text-indigo-300 truncate mt-0.5">{user.email}</div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-900 hover:bg-indigo-800 px-3 py-2 text-sm font-medium text-indigo-100 transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 p-4 pt-16 md:p-8 min-w-0">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/service-advisor" element={<ServiceAdvisor />} />
          <Route path="/deployment-advisor" element={<DeploymentAdvisor />} />
          <Route path="/cost-calculator" element={<CostCalculator />} />
          <Route path="/auto-scaling" element={<AutoScaling />} />
          <Route path="/concepts" element={<CloudConcepts />} />
          <Route path="/about" element={<About />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={<div className="text-slate-600">Page not found. Use the sidebar to go back.</div>}
          />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
