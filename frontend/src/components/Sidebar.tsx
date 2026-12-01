import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Trophy, 
  FileText, 
  LineChart, 
  Cpu, 
  LogOut,
  GraduationCap
} from 'lucide-react';
import { api } from '../services/api';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'exam', label: 'Mock Exam', icon: BookOpen },
    { id: 'practice', label: 'Practice Arena', icon: Trophy },
    { id: 'resources', label: 'Study & PYQs', icon: FileText },
    { id: 'analytics', label: 'Performance', icon: LineChart },
    { id: 'ai-planner', label: 'AI Study Coach', icon: Cpu },
  ];

  const handleLogout = () => {
    api.auth.logout();
    onLogout();
  };

  return (
    <aside className="w-64 glass-panel border-r border-violet-500/10 h-screen fixed left-0 top-0 flex flex-col z-20">
      {/* Brand Logo */}
      <div className="p-6 border-b border-violet-500/10 flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-md shadow-brand-500/25">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-brand-200 to-brand-400 bg-clip-text text-transparent">
            AuraPrep
          </h1>
          <p className="text-[10px] text-brand-300 font-semibold tracking-wider uppercase">Exam Analytics</p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-brand-600/30 to-indigo-600/10 border border-brand-500/30 text-white shadow-sm shadow-brand-900/10'
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className={`h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-brand-400' : 'text-gray-400 group-hover:text-brand-300'
              }`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout Area */}
      <div className="p-4 border-t border-violet-500/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent transition-all duration-200"
        >
          <LogOut className="h-4.5 w-4.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
