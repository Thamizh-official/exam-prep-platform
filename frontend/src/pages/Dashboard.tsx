import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { CheckCircle2, AlertTriangle, ArrowRight, Award, Activity, Flame, ChevronRight, HelpCircle } from 'lucide-react';
import { api } from '../services/api';
import type { AnalyticsData, User } from '../types';

interface DashboardProps {
  user: User;
  setCurrentTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, setCurrentTab }) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await api.analytics.getAnalytics();
        setAnalytics(data);
      } catch (e) {
        console.error('Failed to load dashboard metrics', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-500"></div>
      </div>
    );
  }

  // Fallback radar data if none solved yet
  const radarData = analytics && analytics.subjectWise.length > 0 
    ? analytics.subjectWise.map(s => ({ subject: s.subject, Accuracy: Math.round(s.accuracy) }))
    : [
        { subject: 'Quantitative Aptitude', Accuracy: 0 },
        { subject: 'Logical Reasoning', Accuracy: 0 },
        { subject: 'Verbal Ability', Accuracy: 0 },
        { subject: 'Technical', Accuracy: 0 }
      ];

  const overallAccuracy = analytics ? analytics.averageAccuracy : 0;
  const totalSolved = analytics ? analytics.totalQuestionsSolved : 0;
  const correctCount = analytics ? analytics.correctQuestionsSolved : 0;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Target Government Exams Quick Hub */}
      <div className="glass-panel p-6 rounded-3xl border border-brand-500/25 bg-gradient-to-r from-brand-950/50 via-[#150d2a] to-[#0b0717] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            Specialized Exam Simulators & PYQs
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white">
            TNPSC Group 1, 2, 4 & VAO, SSC, Banking & RRB
          </h2>
          <p className="text-xs text-gray-300 leading-relaxed">
            முந்தைய ஆண்டுகளில் 5+ முறை திரும்பத் திரும்பக் கேட்கப்பட்ட கேள்விகள் (Most Repeated Questions) மற்றும் அதிகாரப்பூர்வ Mock டெஸ்ட்டுகள் தயார்!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setCurrentTab('exam')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white font-bold text-xs transition-all shadow-lg shadow-brand-500/20 flex items-center gap-1.5"
          >
            <span>Launch Exam Portal</span>
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => setCurrentTab('practice')}
            className="px-5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-amber-300 font-bold text-xs transition-all flex items-center gap-1.5"
          >
            <Flame className="h-4 w-4 text-amber-400" />
            <span>Most Repeated PYQs</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Streak card */}
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-semibold tracking-wider uppercase">Active Streak</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{user.streak} Day{user.streak !== 1 ? 's' : ''}</h3>
            <p className="text-xs text-brand-300 font-medium mt-1">Keep it up! Log in daily</p>
          </div>
          <div className="p-4 rounded-xl bg-orange-500/10 text-orange-400">
            <Award className="h-6 w-6" />
          </div>
        </div>

        {/* Solved Card */}
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-semibold tracking-wider uppercase">Questions Solved</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{totalSolved}</h3>
            <p className="text-xs text-emerald-400 font-medium mt-1">{correctCount} Correct answers</p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>

        {/* Accuracy Card */}
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-semibold tracking-wider uppercase">Average Accuracy</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{overallAccuracy.toFixed(1)}%</h3>
            <div className="w-24 bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-brand-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(overallAccuracy, 100)}%` }} 
              />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-brand-500/10 text-brand-400">
            <Activity className="h-6 w-6" />
          </div>
        </div>

        {/* Study time Card */}
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-semibold tracking-wider uppercase">Study Time</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{user.studyHours.toFixed(1)} hrs</h3>
            <p className="text-xs text-indigo-300 font-medium mt-1">Total platform sessions</p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-500/10 text-indigo-400">
            <HelpCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Charts & Recommendations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Mock Exam Performance Trend */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">Mock Test Performance Trend</h3>
            <p className="text-xs text-gray-400">Chronological summary of score and accuracy curves</p>
          </div>
          
          <div className="h-72 w-full mt-4">
            {analytics && analytics.trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.trends}>
                  <XAxis dataKey="date" stroke="#475569" fontSize={11} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#130e2a', borderColor: '#8b5cf6', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} name="Score (+4/-1)" />
                  <Line type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Accuracy (%)" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center border border-dashed border-violet-500/20 rounded-xl p-6 text-center">
                <span className="text-sm text-gray-400">No mock test history found.</span>
                <button 
                  onClick={() => setCurrentTab('exam')}
                  className="mt-3 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-sm font-semibold text-white transition-all shadow-md shadow-brand-500/20"
                >
                  Take a Mock Test
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Subject Mastery Radar */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">Subject Mastery Matrix</h3>
            <p className="text-xs text-gray-400">Accuracy profile based on subject tags</p>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={9} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={9} />
                <Radar name="Accuracy" dataKey="Accuracy" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Weak Areas & Study Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recommendation card */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h3 className="text-lg font-bold text-white">AI-Generated Prep Recommendations</h3>
          </div>
          
          <div className="space-y-3">
            {analytics && analytics.recommendations.map((rec, i) => (
              <div key={i} className="flex gap-3 p-4 rounded-xl bg-violet-500/5 border border-violet-500/10 items-start">
                <div className="h-2 w-2 rounded-full bg-brand-400 mt-1.5 flex-shrink-0" />
                <p className="text-sm text-gray-300 leading-relaxed">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Study Portal Shortcut Panel */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white">Start Preparing Now</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Launch personalized practice sessions or download exam papers tailored to your weak points.
            </p>
          </div>

          <div className="space-y-3 mt-6">
            <button 
              onClick={() => setCurrentTab('practice')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 font-semibold text-sm text-white transition-all shadow-md shadow-brand-500/20 group"
            >
              <span>Practice Arena</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            
            <button 
              onClick={() => setCurrentTab('resources')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-semibold text-sm text-gray-300 hover:text-white border border-slate-700/60 transition-all group"
            >
              <span>Study Notes & PYQs</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
