import React, { useState } from 'react';
import { Mail, Lock, User as UserIcon, Calendar, ArrowRight, GraduationCap } from 'lucide-react';
import { api } from '../services/api';
import type { User } from '../types';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetExam, setTargetExam] = useState('GATE CS');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Connect check
      await api.checkConnection();
      
      let res;
      if (isLogin) {
        res = await api.auth.login(email, password);
      } else {
        res = await api.auth.register(name, email, password, targetExam);
      }
      onAuthSuccess(res.user);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await api.checkConnection();
      const res = await api.auth.login('demo@exam.com', 'password');
      onAuthSuccess(res.user);
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative p-6">
      {/* Background visual nodes */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-brand-500/10 rounded-full blur-[128px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/3 w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-[128px] pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-xl shadow-brand-500/20 mb-2">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-brand-100 to-indigo-300 bg-clip-text text-transparent">
            AuraPrep
          </h1>
          <p className="text-sm text-gray-400">Intelligent preparation & performance analytics portal</p>
        </div>

        {/* Card */}
        <div className="glass-panel p-8 rounded-2xl space-y-6 border border-violet-500/15">
          <div className="flex gap-2 p-1 rounded-xl bg-[#0b0717]/60 border border-violet-500/10">
            <button
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                isLogin ? 'bg-brand-500 text-white shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                !isLogin ? 'bg-brand-500 text-white shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Target Competitive Exam</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-500" />
                  <select
                    value={targetExam}
                    onChange={(e) => setTargetExam(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm appearance-none cursor-pointer"
                  >
                    <option value="GATE CS" className="bg-[#110b25] text-white">GATE Computer Science</option>
                    <option value="UPSC CSAT" className="bg-[#110b25] text-white">UPSC CSAT</option>
                    <option value="GRE Aptitude" className="bg-[#110b25] text-white">GRE Aptitude Exam</option>
                    <option value="JEE Main" className="bg-[#110b25] text-white">JEE Mains (Aptitude)</option>
                    <option value="General Aptitude" className="bg-[#110b25] text-white">General Aptitude</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 mt-2 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <span>Loading...</span>
              ) : (
                <>
                  <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Mode */}
          <div className="pt-4 border-t border-violet-500/10 text-center">
            <button
              onClick={handleDemoLogin}
              className="text-xs text-brand-300 hover:text-brand-200 font-semibold transition-all underline decoration-brand-500/40 underline-offset-4"
            >
              Or Sign In instantly with Demo Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
