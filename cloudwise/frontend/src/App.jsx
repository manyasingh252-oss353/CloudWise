import { useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { LayoutDashboard, Layers, ShieldCheck, Calculator, Activity, BookOpen, Info, Menu, X, Cloud } from 'lucide-react';
import Dashboard from './pages/Dashboard.jsx';
import ServiceAdvisor from './pages/ServiceAdvisor.jsx';
import DeploymentAdvisor from './pages/DeploymentAdvisor.jsx';
import CostCalculator from './pages/CostCalculator.jsx';
import AutoScaling from './pages/AutoScaling.jsx';
import CloudConcepts from './pages/CloudConcepts.jsx';
import About from './pages/About.jsx';

const NAV = [['/', 'Dashboard', LayoutDashboard], ['/service-advisor', 'Service Model Advisor', Layers], ['/deployment-advisor', 'Deployment Model Advisor', ShieldCheck], ['/cost-calculator', 'Cloud Cost Calculator', Calculator], ['/auto-scaling', 'Auto-Scaling Simulator', Activity], ['/concepts', 'Cloud Computing Concepts', BookOpen], ['/about', 'About Project', Info]];

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen md:flex">
      <button aria-label="Toggle menu" className="md:hidden fixed top-3 left-3 z-30 p-2 rounded-lg bg-white shadow" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      <aside className={`fixed md:static z-20 inset-y-0 left-0 w-64 bg-indigo-950 text-indigo-100 p-4 transition-transform ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="flex items-center gap-2 text-white font-bold text-xl mb-6 mt-10 md:mt-2"><Cloud /> CloudWise</div>
        <nav className="space-y-1">{NAV.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-violet-600 text-white' : 'hover:bg-indigo-900'}`}><Icon size={18} />{label}</NavLink>))}</nav>
      </aside>
      <main className="flex-1 p-4 pt-16 md:p-8 min-w-0">
        <Routes>
          <Route path="/" element={<Dashboard />} /><Route path="/service-advisor" element={<ServiceAdvisor />} /><Route path="/deployment-advisor" element={<DeploymentAdvisor />} />
          <Route path="/cost-calculator" element={<CostCalculator />} /><Route path="/auto-scaling" element={<AutoScaling />} /><Route path="/concepts" element={<CloudConcepts />} /><Route path="/about" element={<About />} />
          <Route path="*" element={<div className="text-slate-600">Page not found. Use the sidebar to go back.</div>} />
        </Routes>
      </main>
    </div>
  );
}
