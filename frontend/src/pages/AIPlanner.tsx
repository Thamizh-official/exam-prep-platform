import React, { useState, useEffect } from 'react';
import { Send, Calendar, Bot, User as UserIcon, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import type { User, AnalyticsData } from '../types';

interface Message {
  sender: 'ai' | 'user';
  text: string;
  timestamp: Date;
}

interface AIPlannerProps {
  user: User;
}

export const AIPlanner: React.FC<AIPlannerProps> = ({ user }) => {
  const [examDate, setExamDate] = useState('2026-10-15');
  const [schedule, setSchedule] = useState<{ week: string; tasks: string[]; focus: string }[] | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  // Chatbot state
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: `Hello ${user.name}! I am your AuraPrep AI Study Coach. I've analyzed your performance metrics. How can I help you with your preparation today? (e.g. ask me for a formula, study tips, or how to improve speed!)`,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const data = await api.analytics.getAnalytics();
        setAnalytics(data);
      } catch (e) {
        console.error(e);
      }
    };
    loadAnalytics();
  }, [user]);

  const generateSchedule = () => {
    setLoadingSchedule(true);
    setTimeout(() => {
      // Custom schedule based on target exam and weaknesses
      const target = user.targetExam;
      const weakTopicList = analytics ? analytics.topicWise.filter(t => t.accuracy < 65).map(t => t.topic) : [];
      
      const generated = [
        {
          week: 'Week 1-2: Foundations & Core Concepts',
          focus: weakTopicList.length > 0 ? `Review foundations of: ${weakTopicList.slice(0, 2).join(', ')}` : 'Syllabus alignment & diagnostic tests',
          tasks: [
            `Study topic summaries for ${target} core segments`,
            'Take 2 topic-wise quizzes in Practice Arena daily',
            'Bookmark and memorize critical formulas'
          ]
        },
        {
          week: 'Week 3-4: Speed Enhancement & Practice',
          focus: 'Time management & solving shortcuts',
          tasks: [
            'Practice time-bound mock quizzes in your weakest topics',
            'Focus on reducing time spent per question to under 60 seconds',
            'Solve 1 previous year paper (PYQ) under exam conditions'
          ]
        },
        {
          week: 'Week 5-6: Adaptive Mock Examinations',
          focus: 'Syllabus mastery & simulator practice',
          tasks: [
            'Attempt 1 full-syllabus Mock Exam every 3 days',
            'Conduct detailed scorecard reviews for incorrect questions',
            'Revise and double-check high-weightage formulas'
          ]
        },
        {
          week: 'Week 7+: Final Revision & Review',
          focus: 'Confidence building & notes review',
          tasks: [
            'Read all bookmarked study notes',
            'Take light practice tests to keep analytical skills sharp',
            'Ensure adequate rest before exam day'
          ]
        }
      ];

      setSchedule(generated);
      setLoadingSchedule(false);
    }, 800);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: Message = {
      sender: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    const query = inputText.toLowerCase();
    setInputText('');

    // Simulate AI thinking and replying
    setTimeout(() => {
      let aiText = '';
      if (query.includes('formula') || query.includes('work') || query.includes('interest')) {
        aiText = `Here is a quick formula sheet refresh:
1. **Time & Work**: Work Done = Rate × Time. If A takes x days and B takes y days, together they take (x × y) / (x + y) days.
2. **Simple Interest**: SI = (P × R × T) / 100.
3. **Compound Interest**: Amount = P × (1 + R/100)^T.
Would you like me to write a sample question for any of these?`;
      } else if (query.includes('speed') || query.includes('time') || query.includes('slow')) {
        aiText = `To improve your speed on competitive exams:
1. **The 30-Second Rule**: If you don't know the starting step after reading a question for 30 seconds, mark it and move on.
2. **Elimination Strategy**: Eliminate obviously wrong options first. 
3. **Practice Time-Bound Quizzes**: In the Practice Arena, choose 5-question quizzes and try to finish them in under 4 minutes.
Currently, your average solving speed is ${analytics ? analytics.averageSpeed.toFixed(0) : '25'}s. You are on track!`;
      } else if (query.includes('weak') || query.includes('improve') || query.includes('accuracy')) {
        const weakTopics = analytics ? analytics.topicWise.filter(t => t.accuracy < 60) : [];
        if (weakTopics.length > 0) {
          aiText = `Based on your test records, your primary improvement areas are **${weakTopics.map(w => w.topic).join(', ')}**. 
I suggest:
1. Re-reading the corresponding study notes in the Study Hub.
2. Launching 10-question practice quizzes in these topics set to 'Easy' difficulty to rebuild accuracy, then moving to 'Medium'.`;
        } else {
          aiText = "Your accuracy across completed tests is looking solid! To continue improving, try taking Mock Exams on topics you haven't reviewed yet, or increase the practice difficulty to 'Hard'.";
        }
      } else if (query.includes('motivation') || query.includes('stress') || query.includes('tired')) {
        aiText = "Consistency is the key to cracking competitive examinations. You currently have a study streak of **" + user.streak + " days**! Take short 5-minute breaks after every 25 minutes of studying (Pomodoro method). You've got this, keep pushing forward!";
      } else {
        aiText = `That's an interesting question. Remember, for ${user.targetExam}, conceptual clarity and speed are paramount. Make sure you practice the previous year papers (PYQs) in the library, and take daily adaptive tests. Let me know if you need specific formulas or study tips!`;
      }

      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: aiText, timestamp: new Date() }
      ]);
    }, 700);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      
      {/* Column 1: Study Scheduler */}
      <div className="glass-panel p-8 rounded-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand-500/10 rounded-xl text-brand-400">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Dynamic Study Planner</h2>
            <p className="text-sm text-gray-400">Custom syllabus scheduler based on your exam date</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400">Target Exam</label>
            <input 
              type="text" 
              disabled 
              value={user.targetExam} 
              className="w-full px-3 py-2.5 rounded-xl glass-input text-sm opacity-70 cursor-not-allowed"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400">Exam Date</label>
            <input 
              type="date" 
              value={examDate} 
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>
        </div>

        <button
          onClick={generateSchedule}
          disabled={loadingSchedule}
          className="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-bold text-sm tracking-wide transition-all shadow-md shadow-brand-500/25 flex items-center justify-center gap-1.5"
        >
          <Sparkles className="h-4.5 w-4.5" />
          {loadingSchedule ? 'Analyzing metrics...' : 'Generate AI Study Schedule'}
        </button>

        {schedule && (
          <div className="space-y-4 pt-4 border-t border-violet-500/10">
            {schedule.map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#0b0717]/80 border border-violet-500/10 space-y-2">
                <span className="text-xs font-bold text-brand-300">{item.week}</span>
                <div className="flex gap-2 items-start mt-1 text-xs bg-brand-500/5 p-2 rounded-lg border border-brand-500/10">
                  <AlertCircle className="h-4 w-4 text-brand-400 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-300 font-semibold">{item.focus}</p>
                </div>
                <ul className="list-disc pl-5 text-xs text-gray-400 space-y-1 pt-1.5">
                  {item.tasks.map((task, tIdx) => (
                    <li key={tIdx}>{task}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Column 2: AI Coach Chatbot */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-brand-500/20 h-[560px] flex flex-col justify-between">
        {/* Chat Header */}
        <div className="px-6 py-4 bg-brand-950/80 border-b border-violet-500/10 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brand-500/10 text-brand-300">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">AuraPrep AI Study Coach</h3>
            <span className="text-[10px] text-emerald-400 font-medium">Online • Active Assistant</span>
          </div>
        </div>

        {/* Message Panel */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-[#110b25]/70">
          {messages.map((msg, idx) => {
            const isAi = msg.sender === 'ai';
            return (
              <div key={idx} className={`flex gap-3 ${isAi ? 'justify-start' : 'justify-end'}`}>
                {isAi && (
                  <div className="h-8 w-8 rounded-lg bg-brand-500/10 border border-brand-500/25 flex items-center justify-center text-brand-300 flex-shrink-0">
                    <Bot className="h-4.5 w-4.5" />
                  </div>
                )}
                <div className={`max-w-[75%] p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                  isAi 
                    ? 'bg-slate-800/80 border border-slate-700 text-gray-200' 
                    : 'bg-brand-500 text-white shadow-md'
                }`}>
                  {msg.text}
                </div>
                {!isAi && (
                  <div className="h-8 w-8 rounded-lg bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-300 flex-shrink-0">
                    <UserIcon className="h-4.5 w-4.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Chat input */}
        <form onSubmit={handleSendMessage} className="p-4 bg-brand-950/40 border-t border-violet-500/10 flex gap-2">
          <input
            type="text"
            placeholder="Ask a doubt or request formulas..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl glass-input text-xs"
          />
          <button
            type="submit"
            className="p-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white transition-all shadow-md shadow-brand-500/20"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

    </div>
  );
};
