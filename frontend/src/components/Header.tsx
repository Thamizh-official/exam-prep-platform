import React from 'react';
import { Flame, Clock, User as UserIcon, Calendar } from 'lucide-react';
import type { User } from '../types';

interface HeaderProps {
  user: User | null;
  currentTab: string;
}

export const Header: React.FC<HeaderProps> = ({ user, currentTab }) => {
  const getPageTitle = () => {
    switch (currentTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'exam': return 'Mock Exam Simulator';
      case 'practice': return 'Adaptive Practice Arena';
      case 'resources': return 'Study Resource Library';
      case 'analytics': return 'Performance Deep Dive';
      case 'ai-planner': return 'AI Study Planner & Coach';
      default: return 'AuraPrep Portal';
    }
  };

  const formattedHours = user ? user.studyHours.toFixed(1) : '0.0';

  return (
    <header className="h-20 glass border-b border-violet-500/10 px-8 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h2 className="text-xl font-bold bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
          {getPageTitle()}
        </h2>
        <p className="text-xs text-gray-400">Welcome back to your study desk</p>
      </div>

      <div className="flex items-center gap-6">
        {/* Exam Tag */}
        {user && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
            <Calendar className="h-4 w-4 text-indigo-400" />
            <span className="text-xs font-semibold text-indigo-200 uppercase tracking-wider">
              {user.targetExam}
            </span>
          </div>
        )}

        {/* Streak Counter */}
        {user && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20">
            <Flame className="h-4.5 w-4.5 text-orange-500 fill-orange-500 animate-pulse" />
            <span className="text-sm font-bold text-orange-400">
              {user.streak} Day{user.streak !== 1 ? 's' : ''} Streak
            </span>
          </div>
        )}

        {/* Study Hours */}
        {user && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-500/10 border border-brand-500/20">
            <Clock className="h-4.5 w-4.5 text-brand-400" />
            <span className="text-sm font-bold text-brand-300">
              {formattedHours} hrs studied
            </span>
          </div>
        )}

        {/* User Card */}
        {user && (
          <div className="flex items-center gap-3 pl-4 border-l border-violet-500/10">
            <div className="p-2 rounded-lg bg-brand-500/15 border border-brand-500/20 text-brand-300">
              <UserIcon className="h-4 w-4" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-white leading-tight">{user.name}</p>
              <p className="text-[10px] text-gray-400 leading-none">Student</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
