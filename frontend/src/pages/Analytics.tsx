import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { LineChart, Zap, TrendingUp, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import type { AnalyticsData } from '../types';

export const Analytics: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const res = await api.analytics.getAnalytics();
        setData(res);
      } catch (e) {
        console.error('Error loading analytics', e);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-500"></div>
      </div>
    );
  }

  if (!data || data.totalTests === 0) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center glass-panel rounded-2xl py-12 space-y-4">
        <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto" />
        <h3 className="text-xl font-bold text-white">No Test Records Found</h3>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          We need at least one practice test or mock exam submission to compute detailed performance metrics.
        </p>
      </div>
    );
  }

  // Formatting scatter plot data (Speed vs Accuracy)
  // X = Speed (s), Y = Accuracy (%), Name = Topic
  const scatterPlotData = data.topicWise.map(t => ({
    name: t.topic,
    speed: Number(t.averageSpeed.toFixed(0)),
    accuracy: Number(t.accuracy.toFixed(0)),
    count: t.totalQuestions
  }));

  // Subject Speed Bar Chart Data
  const speedChartData = data.subjectWise.map(s => ({
    subject: s.subject.split(' ')[0], // short name
    speed: Number(s.averageSpeed.toFixed(0)),
    fullName: s.subject
  }));

  // Strengths and Weaknesses lists
  const strengths = data.topicWise.filter(t => t.accuracy >= 75);
  const weaknesses = data.topicWise.filter(t => t.accuracy < 60);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-violet-500/10 text-brand-400">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-gray-400 uppercase font-semibold">Average Time Per Question</span>
              <h4 className="text-2xl font-extrabold text-white mt-0.5">{data.averageSpeed.toFixed(0)} seconds</h4>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-gray-400 uppercase font-semibold">Overall Exam Accuracy</span>
              <h4 className="text-2xl font-extrabold text-white mt-0.5">{data.averageAccuracy.toFixed(1)}%</h4>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
              <LineChart className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-gray-400 uppercase font-semibold">Total Exam Marks Trend</span>
              <h4 className="text-2xl font-extrabold text-white mt-0.5">
                {data.trends.length > 0 ? `${data.trends[data.trends.length - 1].score} pts latest` : '0 pts'}
              </h4>
            </div>
          </div>
        </div>
      </div>

      {/* Speed vs Accuracy Scatter Plot & Subject Speeds Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Scatter Plot */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">Speed vs. Accuracy Scatter Analysis</h3>
            <p className="text-xs text-gray-400">Perfect targets: Bottom-Right quadrant (high accuracy, low time spent)</p>
          </div>
          
          <div className="h-80 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                <XAxis 
                  type="number" 
                  dataKey="speed" 
                  name="Speed" 
                  unit="s" 
                  stroke="#64748b" 
                  fontSize={11}
                  label={{ value: 'Time Spent (seconds)', position: 'insideBottom', offset: -10, fill: '#94a3b8', fontSize: 11 }}
                />
                <YAxis 
                  type="number" 
                  dataKey="accuracy" 
                  name="Accuracy" 
                  unit="%" 
                  domain={[0, 100]}
                  stroke="#64748b" 
                  fontSize={11}
                  label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft', offset: 0, fill: '#94a3b8', fontSize: 11 }}
                />
                <ZAxis type="number" dataKey="count" range={[60, 400]} />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ backgroundColor: '#130e2a', borderColor: '#8b5cf6', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Scatter name="Topics" data={scatterPlotData} fill="#c084fc">
                  {scatterPlotData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.accuracy >= 70 ? '#10b981' : '#f59e0b'} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Speed Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">Average Speed by Domain</h3>
            <p className="text-xs text-gray-400">Seconds spent per question by subject</p>
          </div>

          <div className="h-72 w-full flex items-center justify-center pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={speedChartData}>
                <XAxis dataKey="subject" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} unit="s" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#130e2a', borderColor: '#8b5cf6', borderRadius: '12px' }}
                />
                <Bar dataKey="speed" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Avg Speed (s)">
                  {speedChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#8b5cf6' : '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Strengths vs Weaknesses list table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Strengths */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 border border-emerald-500/10">
          <div>
            <h3 className="text-md font-bold text-emerald-400">Strong Skill Domains (&gt;75% Accuracy)</h3>
            <p className="text-xs text-gray-400">Topics you have mastered</p>
          </div>
          
          <div className="divide-y divide-violet-500/10">
            {strengths.length > 0 ? strengths.map((s, idx) => (
              <div key={idx} className="py-3 flex justify-between items-center text-sm">
                <div>
                  <span className="font-semibold text-white">{s.topic}</span>
                  <span className="block text-[10px] text-gray-400">{s.subject}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-emerald-400">{s.accuracy.toFixed(0)}%</span>
                  <span className="block text-[10px] text-gray-400">{s.averageSpeed.toFixed(0)}s per q</span>
                </div>
              </div>
            )) : (
              <p className="text-xs text-gray-400 py-4">No topics currently above 75% accuracy.</p>
            )}
          </div>
        </div>

        {/* Weaknesses */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 border border-amber-500/10">
          <div>
            <h3 className="text-md font-bold text-amber-400">Improvement Domains (&lt;60% Accuracy)</h3>
            <p className="text-xs text-gray-400">Topics needing revision and focus</p>
          </div>

          <div className="divide-y divide-violet-500/10">
            {weaknesses.length > 0 ? weaknesses.map((w, idx) => (
              <div key={idx} className="py-3 flex justify-between items-center text-sm">
                <div>
                  <span className="font-semibold text-white">{w.topic}</span>
                  <span className="block text-[10px] text-gray-400">{w.subject}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-amber-400">{w.accuracy.toFixed(0)}%</span>
                  <span className="block text-[10px] text-gray-400">{w.averageSpeed.toFixed(0)}s per q</span>
                </div>
              </div>
            )) : (
              <p className="text-xs text-gray-400 py-4">No topics currently under 60% accuracy. Great job!</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
