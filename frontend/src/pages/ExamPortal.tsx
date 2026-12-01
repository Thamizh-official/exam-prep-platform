import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Calculator as CalcIcon, Edit3, Clock, ChevronRight, ChevronLeft, 
  CheckCircle, XCircle, Award, Flame, Filter, ArrowLeft, ShieldCheck 
} from 'lucide-react';
import { api } from '../services/api';
import type { Question, TestRecord, ExamCategoryConfig } from '../types';
import { EXAM_CATEGORIES } from '../data/examData';
import { Calculator } from '../components/Calculator';
import { Scratchpad } from '../components/Scratchpad';

export const ExamPortal: React.FC = () => {
  // Portal stages: 'select_exam' | 'guidelines' | 'testing' | 'result'
  const [stage, setStage] = useState<'select_exam' | 'guidelines' | 'testing' | 'result'>('select_exam');
  const [selectedExam, setSelectedExam] = useState<ExamCategoryConfig>(EXAM_CATEGORIES[0]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'tnpsc' | 'ssc_bank' | 'rrb_upsc' | 'repeated'>('all');
  const [selectedQuestionCount, setSelectedQuestionCount] = useState<number>(25);
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);

  // Testing states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [questionTimeSpent, setQuestionTimeSpent] = useState<Record<number, number>>({});
  const [questionStatus, setQuestionStatus] = useState<Record<number, 'visited' | 'answered' | 'marked' | 'marked-answered'>>({});
  const [timeRemaining, setTimeRemaining] = useState(600); // in seconds
  
  // Widget toggles
  const [showCalc, setShowCalc] = useState(false);
  const [showPad, setShowPad] = useState(false);

  // Result state
  const [result, setResult] = useState<TestRecord | null>(null);

  // Track time remaining
  useEffect(() => {
    let timer: any;
    if (stage === 'testing') {
      timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            submitExam(true);
            return 0;
          }
          return prev - 1;
        });

        setQuestionTimeSpent((prev) => ({
          ...prev,
          [currentIdx]: (prev[currentIdx] || 0) + 1
        }));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [stage, currentIdx]);

  // Filter exams for selector
  const filteredExams = EXAM_CATEGORIES.filter(exam => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'tnpsc') return exam.id.startsWith('tnpsc');
    if (activeFilter === 'ssc_bank') return exam.id === 'ssc_cgl' || exam.id === 'banking';
    if (activeFilter === 'rrb_upsc') return exam.id === 'railway' || exam.id === 'upsc';
    if (activeFilter === 'repeated') return exam.id === 'most_repeated';
    return true;
  });

  const handleSelectExamCard = (exam: ExamCategoryConfig) => {
    setSelectedExam(exam);
    setStage('guidelines');
  };

  const startExamNow = async () => {
    setLoading(true);
    try {
      const isRepeatedMaster = selectedExam.id === 'most_repeated';
      const categoryFilter = isRepeatedMaster ? undefined : selectedExam.name;
      const onlyRepeated = isRepeatedMaster ? true : undefined;

      const data = await api.tests.getQuestions(
        undefined, 
        undefined, 
        undefined, 
        selectedQuestionCount,
        categoryFilter,
        onlyRepeated
      );

      if (!data || data.length === 0) {
        alert('Questions currently loading. Please retry.');
        setLoading(false);
        return;
      }

      setQuestions(data);
      setSelectedAnswers({});
      setQuestionTimeSpent({});
      
      const initialStatus: typeof questionStatus = {};
      data.forEach((_, idx) => {
        initialStatus[idx] = 'visited';
      });
      setQuestionStatus(initialStatus);
      
      // Calculate realistic time: 1 min per question or 180 mins for 200 questions
      const durationMins = selectedQuestionCount === 200 
        ? 180 
        : selectedQuestionCount === 100 
        ? 90 
        : selectedQuestionCount === 50 
        ? 45 
        : selectedQuestionCount;

      setTimeRemaining(durationMins * 60);
      setCurrentIdx(0);
      setStage('testing');
    } catch (e) {
      console.error('Failed to load mock exam', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optIdx: number) => {
    setSelectedAnswers(prev => ({ ...prev, [currentIdx]: optIdx }));
    setQuestionStatus(prev => ({
      ...prev,
      [currentIdx]: prev[currentIdx] === 'marked' || prev[currentIdx] === 'marked-answered' ? 'marked-answered' : 'answered'
    }));
  };

  const clearResponse = () => {
    const updatedAnswers = { ...selectedAnswers };
    delete updatedAnswers[currentIdx];
    setSelectedAnswers(updatedAnswers);

    setQuestionStatus(prev => ({
      ...prev,
      [currentIdx]: prev[currentIdx] === 'marked-answered' ? 'marked' : 'visited'
    }));
  };

  const toggleMarkForReview = () => {
    const isAnswered = selectedAnswers[currentIdx] !== undefined;
    const currentStatus = questionStatus[currentIdx];

    let nextStatus: typeof currentStatus = 'marked';
    if (currentStatus === 'marked') {
      nextStatus = isAnswered ? 'answered' : 'visited';
    } else if (currentStatus === 'marked-answered') {
      nextStatus = 'answered';
    } else {
      nextStatus = isAnswered ? 'marked-answered' : 'marked';
    }

    setQuestionStatus(prev => ({ ...prev, [currentIdx]: nextStatus }));
  };

  const submitExam = async (forced = false) => {
    if (!forced) {
      const answeredCount = Object.keys(selectedAnswers).length;
      const unattempted = questions.length - answeredCount;
      const confirmed = window.confirm(
        `Are you sure you want to finish the exam?\n\nAnswered: ${answeredCount}\nUnattempted: ${unattempted}\nTime Left: ${formatTime(timeRemaining)}`
      );
      if (!confirmed) return;
    }

    setLoading(true);
    try {
      const payload = questions.map((q, idx) => ({
        questionId: q._id,
        selectedAnswer: selectedAnswers[idx] ?? -1,
        timeSpent: questionTimeSpent[idx] || 5
      }));

      const record = await api.tests.submitTest('mock', selectedExam.name, payload);
      setResult(record);
      setStage('result');
    } catch (e) {
      console.error('Submission failed', e);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQ = questions[currentIdx];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto relative min-h-[calc(100vh-80px)]">
      
      {/* ------------------------------------------------------------- */}
      {/* 1. EXAM SELECTION HUB */}
      {/* ------------------------------------------------------------- */}
      {stage === 'select_exam' && (
        <div className="space-y-8">
          {/* Header Banner */}
          <div className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden border border-brand-500/20 bg-gradient-to-r from-brand-950/40 via-purple-950/20 to-[#0b0717]">
            <div className="relative z-10 max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/20 border border-brand-500/30 text-brand-300 text-xs font-semibold">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                Target Exam Mock Test Portal
              </div>
              <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight">
                Government Exam Simulator & PYQs
              </h1>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                TNPSC Group 1, Group 2, Group 4 & VAO, SSC CGL, Banking, Railway, and UPSC Civil Services - தனித்தனியாக Mock Test மற்றும் அதிக முறை திரும்பத் திரும்பக் கேட்கப்பட்ட Previous Year Questions (PYQ) தொகுப்பு.
              </p>
            </div>

            {/* Background Glow */}
            <div className="absolute right-0 top-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2.5 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mr-2">
              <Filter className="h-3.5 w-3.5" /> Filter Exams:
            </span>
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeFilter === 'all'
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                  : 'bg-slate-800/60 text-gray-400 hover:text-white border border-slate-700/60'
              }`}
            >
              All Exams ({EXAM_CATEGORIES.length})
            </button>
            <button
              onClick={() => setActiveFilter('tnpsc')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeFilter === 'tnpsc'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-slate-800/60 text-gray-400 hover:text-white border border-slate-700/60'
              }`}
            >
              🎯 TNPSC (Gr 1, 2, 4 & VAO)
            </button>
            <button
              onClick={() => setActiveFilter('ssc_bank')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeFilter === 'ssc_bank'
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                  : 'bg-slate-800/60 text-gray-400 hover:text-white border border-slate-700/60'
              }`}
            >
              💼 SSC CGL & Banking
            </button>
            <button
              onClick={() => setActiveFilter('rrb_upsc')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeFilter === 'rrb_upsc'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'bg-slate-800/60 text-gray-400 hover:text-white border border-slate-700/60'
              }`}
            >
              🚆 Railway & UPSC
            </button>
            <button
              onClick={() => setActiveFilter('repeated')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeFilter === 'repeated'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                  : 'bg-slate-800/60 text-gray-400 hover:text-white border border-slate-700/60'
              }`}
            >
              🔥 Most Repeated PYQs
            </button>
          </div>

          {/* Exam Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam) => (
              <div 
                key={exam.id}
                onClick={() => handleSelectExamCard(exam)}
                className="glass-panel p-6 rounded-3xl border border-violet-500/10 hover:border-brand-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/10 hover:-translate-y-1 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Top Badge & Code */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-lg text-[11px] font-mono font-bold bg-[#0b0717]/80 text-brand-300 border border-violet-500/20">
                      {exam.code}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${exam.accentBg}`}>
                      {exam.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-brand-300 transition-colors">
                      {exam.name}
                    </h3>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      {exam.description}
                    </p>
                  </div>
                </div>

                {/* Details Footer */}
                <div className="pt-6 mt-4 border-t border-violet-500/10 space-y-4">
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-300">
                    <div className="flex items-center gap-1.5 p-2 rounded-xl bg-[#0b0717]/60 border border-violet-500/10">
                      <Clock className="h-3.5 w-3.5 text-brand-400" />
                      <span>{exam.durationMinutes} Mins</span>
                    </div>
                    <div className="flex items-center gap-1.5 p-2 rounded-xl bg-[#0b0717]/60 border border-violet-500/10">
                      <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{exam.availableQuestionsCount || 1050}+ In Bank</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-gray-400 flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                    <span>{exam.markingScheme}</span>
                  </div>

                  <button
                    className={`w-full py-2.5 rounded-xl font-bold text-xs tracking-wide text-white transition-all bg-gradient-to-r ${exam.color} shadow-lg opacity-90 group-hover:opacity-100 flex items-center justify-center gap-2`}
                  >
                    <span>Configure & Take {exam.name}</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. GUIDELINES MODAL / STAGE */}
      {/* ------------------------------------------------------------- */}
      {stage === 'guidelines' && (
        <div className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl space-y-6 border border-brand-500/30">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setStage('select_exam')}
              className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Exams
            </button>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                📚 1,050+ Questions Available
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                {selectedExam.code}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white">{selectedExam.name} - Mock Examination</h2>
            <p className="text-xs text-gray-400">{selectedExam.description}</p>
          </div>

          {/* Test Length Selector */}
          <div className="space-y-2.5 pt-1">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
              Select Number of Questions for this Mock Test:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { count: 10, label: '10 Qs', time: '10 Mins' },
                { count: 25, label: '25 Qs', time: '25 Mins' },
                { count: 50, label: '50 Qs', time: '45 Mins' },
                { count: 100, label: '100 Qs', time: '90 Mins' },
                { count: 200, label: '200 Qs', time: '180 Mins' }
              ].map(item => (
                <button
                  key={item.count}
                  type="button"
                  onClick={() => setSelectedQuestionCount(item.count)}
                  className={`p-3 rounded-2xl text-center border transition-all ${
                    selectedQuestionCount === item.count
                      ? 'bg-brand-500 border-brand-500 text-white shadow-lg shadow-brand-500/25 ring-2 ring-brand-400'
                      : 'bg-[#0b0717]/70 border-violet-500/20 text-gray-400 hover:text-white hover:border-violet-500/40'
                  }`}
                >
                  <div className="font-extrabold text-sm">{item.label}</div>
                  <div className="text-[10px] text-gray-300 mt-0.5">{item.time}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0b0717]/80 border border-violet-500/10 space-y-3.5 text-xs text-gray-300">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" /> Exam Rules & Structure:
            </h3>
            <ul className="list-disc pl-5 space-y-2 leading-relaxed">
              <li>Test Size: <strong className="text-white">{selectedQuestionCount} Questions</strong> drawn randomly from our 1,050+ question repository.</li>
              <li>Exam Duration: <strong className="text-white">{selectedQuestionCount === 200 ? 180 : selectedQuestionCount === 100 ? 90 : selectedQuestionCount === 50 ? 45 : selectedQuestionCount} Minutes</strong></li>
              <li>Marking Scheme: <strong className="text-amber-300">{selectedExam.markingScheme}</strong></li>
              <li>Features: Question Palette, Mark for Review, On-screen Calculator & Scratchpad.</li>
              <li>Timer-Based Auto Submit: The test will automatically conclude when the time runs out.</li>
            </ul>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => setStage('select_exam')}
              className="w-1/3 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-gray-300 font-semibold text-xs transition-all"
            >
              Cancel
            </button>
            <button
              onClick={startExamNow}
              disabled={loading}
              className="w-2/3 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white font-bold text-xs tracking-wide transition-all shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Drawing {selectedQuestionCount} Questions from Bank...</span>
              ) : (
                <>
                  <span>Begin {selectedQuestionCount}-Question Mock</span>
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. TESTING STAGE */}
      {/* ------------------------------------------------------------- */}
      {stage === 'testing' && questions.length > 0 && currentQ && (
        <div className="space-y-6">
          {/* Exam Header bar */}
          <div className="glass-panel p-4 rounded-2xl flex flex-wrap gap-4 items-center justify-between border border-violet-500/20">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-lg text-xs font-bold bg-[#0b0717] text-brand-300 border border-brand-500/30">
                {selectedExam.code}
              </span>
              <div>
                <h3 className="text-sm font-bold text-white leading-tight">{selectedExam.name}</h3>
                <span className="text-[11px] text-gray-400">Section: General Aptitude & Studies</span>
              </div>
            </div>

            {/* Timer & Controls */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border ${
                timeRemaining < 120 
                  ? 'bg-red-500/10 border-red-500/30 text-red-400 font-bold animate-pulse'
                  : 'bg-[#0b0717]/80 border-violet-500/20 text-brand-300 font-semibold'
              }`}>
                <Clock className="h-4 w-4" />
                <span className="text-sm font-mono tracking-wider">{formatTime(timeRemaining)}</span>
              </div>

              {/* Tools */}
              <button
                onClick={() => setShowCalc(!showCalc)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  showCalc ? 'bg-brand-500 text-white border-brand-500' : 'bg-slate-800 text-gray-300 border-slate-700'
                }`}
                title="Scientific Calculator"
              >
                <CalcIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Calc</span>
              </button>

              <button
                onClick={() => setShowPad(!showPad)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  showPad ? 'bg-brand-500 text-white border-brand-500' : 'bg-slate-800 text-gray-300 border-slate-700'
                }`}
                title="Rough Work Scratchpad"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Rough Pad</span>
              </button>

              <button
                onClick={() => submitExam(false)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
              >
                Submit Exam
              </button>
            </div>
          </div>

          {/* Test Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Question Workspace (3 cols) */}
            <div className="lg:col-span-3 space-y-5">
              <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6 border border-violet-500/15">
                {/* Question Info Tags */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-violet-500/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-lg text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      Question {currentIdx + 1} of {questions.length}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#0b0717]/80 text-gray-300 border border-violet-500/10">
                      {currentQ.subject} • {currentQ.topic}
                    </span>
                  </div>

                  {/* PYQ Badge & Frequency */}
                  <div className="flex items-center gap-2">
                    {currentQ.isRepeated && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse">
                        <Flame className="h-3 w-3 text-amber-400" />
                        Repeated {currentQ.repeatCount || 5}x in PYQs
                      </span>
                    )}
                    {currentQ.pyqDetails && (
                      <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md">
                        📌 {currentQ.pyqDetails}
                      </span>
                    )}
                  </div>
                </div>

                {/* Question Text */}
                <div className="py-2">
                  <h2 className="text-base md:text-lg font-medium text-white leading-relaxed font-sans">
                    {currentQ.text}
                  </h2>
                </div>

                {/* Options List */}
                <div className="space-y-3 pt-2">
                  {currentQ.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[currentIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectOption(optIdx)}
                        className={`w-full p-4 rounded-2xl text-left text-sm font-medium transition-all flex items-center justify-between border ${
                          isSelected
                            ? 'bg-brand-500/20 border-brand-500 text-white shadow-md shadow-brand-500/10'
                            : 'bg-[#0b0717]/60 border-violet-500/10 text-gray-300 hover:bg-[#0b0717] hover:border-violet-500/30'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`h-7 w-7 rounded-xl flex items-center justify-center text-xs font-bold transition-colors ${
                            isSelected ? 'bg-brand-500 text-white' : 'bg-slate-800 text-gray-400'
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </div>
                        {isSelected && <CheckCircle className="h-4 w-4 text-brand-400" />}
                      </button>
                    );
                  })}
                </div>

                {/* Question Navigation Footer */}
                <div className="pt-6 border-t border-violet-500/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={toggleMarkForReview}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 transition-all"
                    >
                      {questionStatus[currentIdx] === 'marked' || questionStatus[currentIdx] === 'marked-answered'
                        ? 'Unmark Review'
                        : 'Mark for Review'}
                    </button>
                    <button
                      onClick={clearResponse}
                      disabled={selectedAnswers[currentIdx] === undefined}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-gray-400 hover:text-white transition-all"
                    >
                      Clear Response
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                      disabled={currentIdx === 0}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-gray-300 flex items-center gap-1 transition-all"
                    >
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </button>
                    <button
                      onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                      disabled={currentIdx === questions.length - 1}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white flex items-center gap-1 transition-all shadow-md shadow-brand-500/20"
                    >
                      Save & Next <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Question Palette Sidebar (1 col) */}
            <div className="glass-panel p-6 rounded-3xl space-y-6 h-fit border border-violet-500/15">
              <div>
                <h4 className="text-sm font-bold text-white">Question Palette</h4>
                <p className="text-[11px] text-gray-400 mt-0.5">Click any number to jump</p>
              </div>

              {/* Grid of question buttons */}
              <div className="grid grid-cols-5 gap-2.5">
                {questions.map((_, idx) => {
                  const status = questionStatus[idx];
                  const isCurrent = currentIdx === idx;
                  let bgStyle = 'bg-slate-800 text-gray-400 border-slate-700';

                  if (status === 'answered') {
                    bgStyle = 'bg-emerald-600 text-white border-emerald-500';
                  } else if (status === 'marked') {
                    bgStyle = 'bg-violet-600 text-white border-violet-500';
                  } else if (status === 'marked-answered') {
                    bgStyle = 'bg-indigo-600 text-white border-2 border-amber-400';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-9 w-9 rounded-xl text-xs font-bold flex items-center justify-center transition-all border ${bgStyle} ${
                        isCurrent ? 'ring-2 ring-white scale-110 shadow-lg' : 'hover:scale-105'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Palette Legend */}
              <div className="space-y-2 pt-4 border-t border-violet-500/10 text-[11px] text-gray-400">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-emerald-600 border border-emerald-500" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-violet-600 border border-violet-500" />
                  <span>Marked for Review</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-indigo-600 border-2 border-amber-400" />
                  <span>Answered & Marked</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-slate-800 border border-slate-700" />
                  <span>Not Visited</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Widgets */}
      {showCalc && <Calculator onClose={() => setShowCalc(false)} />}
      {showPad && <Scratchpad onClose={() => setShowPad(false)} />}

      {/* ------------------------------------------------------------- */}
      {/* 4. RESULT REPORT STAGE */}
      {/* ------------------------------------------------------------- */}
      {stage === 'result' && result && (
        <div className="space-y-8 max-w-4xl mx-auto">
          {/* Card Score */}
          <div className="glass-panel p-8 rounded-3xl text-center space-y-6 border border-brand-500/30">
            <div className="inline-flex p-3 rounded-2xl bg-brand-500/15 text-brand-300">
              <Award className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white">{selectedExam.name} - Scorecard</h2>
              <p className="text-xs text-gray-400 mt-1">Detailed performance evaluation generated</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto pt-2">
              <div className="p-4 rounded-2xl bg-[#0b0717]/85 border border-violet-500/10">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Score</span>
                <h4 className="text-2xl font-extrabold text-white mt-1">{result.score} pts</h4>
              </div>
              <div className="p-4 rounded-2xl bg-[#0b0717]/85 border border-violet-500/10">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Accuracy</span>
                <h4 className="text-2xl font-extrabold text-brand-300 mt-1">{result.accuracy.toFixed(1)}%</h4>
              </div>
              <div className="p-4 rounded-2xl bg-[#0b0717]/85 border border-violet-500/10">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Avg Speed</span>
                <h4 className="text-2xl font-extrabold text-white mt-1">{result.averageSpeed.toFixed(0)}s / q</h4>
              </div>
              <div className="p-4 rounded-2xl bg-[#0b0717]/85 border border-violet-500/10">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Correct Answers</span>
                <h4 className="text-2xl font-extrabold text-emerald-400 mt-1">{result.correctAnswers} / {result.totalQuestions}</h4>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setStage('select_exam')}
                className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all"
              >
                Choose Another Exam
              </button>
              <button
                onClick={startExamNow}
                className="px-6 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs transition-all shadow-md shadow-brand-500/20"
              >
                Retake This Mock Test
              </button>
            </div>
          </div>

          {/* Solutions Review list */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-brand-400" />
              Detailed Solutions & PYQ Explanations
            </h3>

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const userAns = selectedAnswers[idx];
                const isCorrect = userAns === q.correctAnswer;
                
                return (
                  <div key={q._id} className="glass-panel p-6 rounded-3xl space-y-4 border border-violet-500/10">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-brand-300 font-bold text-xs">Q{idx + 1}</span>
                          <span className="text-[11px] text-gray-400">({q.subject} • {q.topic})</span>
                          {q.isRepeated && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              🔥 Repeated {q.repeatCount}x
                            </span>
                          )}
                          {q.pyqDetails && (
                            <span className="px-2 py-0.5 rounded text-[10px] text-emerald-400 bg-emerald-500/10">
                              📌 {q.pyqDetails}
                            </span>
                          )}
                        </div>
                        <h4 className="font-medium text-white leading-relaxed text-sm">
                          {q.text}
                        </h4>
                      </div>

                      <div className="flex-shrink-0">
                        {userAns === undefined ? (
                          <span className="text-gray-400 bg-slate-800 px-3 py-1 rounded-lg text-xs font-semibold">Unattempted</span>
                        ) : isCorrect ? (
                          <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                            <CheckCircle className="h-3.5 w-3.5" /> Correct
                          </span>
                        ) : (
                          <span className="text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                            <XCircle className="h-3.5 w-3.5" /> Incorrect
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3.5 rounded-xl bg-[#0b0717]/60 border border-violet-500/5">
                        <span className="text-gray-400 font-medium">Your Selection:</span>
                        <p className={`font-semibold mt-1 ${userAns === undefined ? 'text-gray-400' : isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                          {userAns !== undefined ? `${String.fromCharCode(65 + userAns)}. ${q.options[userAns]}` : 'Not Answered'}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#0b0717]/60 border border-violet-500/5">
                        <span className="text-gray-400 font-medium">Correct Answer:</span>
                        <p className="font-semibold mt-1 text-emerald-400">
                          {String.fromCharCode(65 + q.correctAnswer)}. {q.options[q.correctAnswer]}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-violet-500/5 border border-violet-500/10 text-xs">
                      <span className="font-bold text-brand-300 uppercase tracking-wider block mb-1">Step-by-Step Solution:</span>
                      <p className="text-gray-300 leading-relaxed font-sans whitespace-pre-line">{q.explanation}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
