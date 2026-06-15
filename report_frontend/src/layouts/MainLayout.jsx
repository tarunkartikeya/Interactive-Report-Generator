import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, FilePlus, Search, History, BarChart3, LogOut, FileText, Lock, RadioTower } from 'lucide-react';

export default function MainLayout() {
  const { logout, user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const userAccessLevel = profile?.accessLevel || 'standard_access';
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      logout();
      navigate('/login');
    }, 450);
  };

  // Menu items with access level requirements
  const menuItems = [
    { 
      name: 'Dashboard', 
      path: '/dashboard', 
      icon: LayoutDashboard, 
      requiredLevels: ['standard_access', 'elevated_access', 'auditor_access'] 
    },
    { 
      name: 'Generate Report', 
      path: '/generate', 
      icon: FilePlus, 
      requiredLevels: ['standard_access', 'elevated_access'],
      tooltip: 'Only Standard & Elevated access can create reports'
    },
    { 
      name: 'AI Semantic Search', 
      path: '/search', 
      icon: Search, 
      requiredLevels: ['elevated_access'],
      tooltip: 'Only Elevated access users can use semantic search'
    },
    { 
      name: 'Report History', 
      path: '/history', 
      icon: History, 
      requiredLevels: ['standard_access', 'elevated_access', 'auditor_access']
    },
    { 
      name: 'System Analytics', 
      path: '/analytics', 
      icon: BarChart3, 
      requiredLevels: ['elevated_access', 'auditor_access'],
      tooltip: 'Only Elevated & Auditor access can view analytics'
    },
  ];

  return (
    <div className={`aurora-shell flex h-screen bg-slate-900 ${isLoggingOut ? 'is-logging-out' : 'main-layout-entry'}`}>
      <div className="plasma-stage opacity-60">
        <span className="plasma-particle" />
        <span className="plasma-particle" />
        <span className="plasma-particle" />
        <span className="plasma-particle" />
        <span className="plasma-particle" />
      </div>
      <aside className="relative z-10 w-72 bg-slate-900 border-r border-slate-800 flex flex-col justify-between">
        <div>
          <div className="p-6 flex items-center gap-3 border-b border-slate-800">
            <div className="bg-blue-600 p-3 rounded-2xl text-white">
              <FileText size={20} />
            </div>
            <div>
              <span className="font-black text-lg text-white tracking-tight neon-word">ReportStudio AI</span>
              <p className="text-[10px] uppercase tracking-[0.35em] text-slate-500 mt-0.5">plasma console</p>
            </div>
          </div>
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const hasAccess = item.requiredLevels.includes(userAccessLevel);
              const isActive = location.pathname === item.path;
              const Icon = item.icon;

              if (!hasAccess) {
                return (
                  <div
                    key={item.path}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-slate-500 opacity-50 cursor-not-allowed group relative"
                    title={item.tooltip || 'No access'}
                  >
                    <Lock size={18} />
                    {item.name}
                  </div>
                );
              }

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 hover:shadow-lg hover:shadow-fuchsia-500/10'
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="status-pill mb-4 flex items-center gap-2 rounded-2xl px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-cyan-200">
            <RadioTower size={14} className="text-blue-400" />
            Live control link
          </div>
          <div className="mb-3 px-2">
            <p className="text-sm font-semibold text-slate-200 truncate">{user}</p>
            <p className="text-xs text-slate-400">
              {userAccessLevel === 'standard_access' && 'Standard Access'}
              {userAccessLevel === 'elevated_access' && 'Elevated Access'}
              {userAccessLevel === 'auditor_access' && 'Auditor Access'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-rose-950/40 border border-slate-700 hover:border-rose-900 text-slate-300 hover:text-rose-400 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>
      <main className="relative z-10 flex-1 bg-slate-950 overflow-y-auto p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
