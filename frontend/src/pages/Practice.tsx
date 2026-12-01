import React, { useState } from 'react';
import { Award, CheckCircle, XCircle, ArrowRight, Flame, Check } from 'lucide-react';
import { api } from '../services/api';
import type { Question } from '../types';

export const Practice: React.FC = () => {
  // Config state
  const [selectedExam, setSelectedExam] = useState<string>('all');
  const [onlyRepeated, setOnlyRepeated] = useState<boolean>(false);
  const [difficulty, setDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [numQuestions, setNumQuestions] = useState(5);
  
  // Game state
  const [isActive, setIsActive] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionAnswers, setSessionAnswers] = useState<{ questionId: string; selectedAnswer: number; timeSpent: number }[]>([]);
  
  // Stats
  const [questionStartTime, setQuestionStartTime] = useState<number>(0);
  const [summary, setSummary] = useState<{ score: number; accuracy: number; total: number; correct: number } | null>(null);

  const startSession = async () => {
    setLoading(true);
    setSummary(null);
    try {
      const examFilter = selectedExam === 'all' ? undefined : selectedExam;
      const diffFilter = difficulty === 'All' ? undefined : difficulty;

      const data = await api.tests.getQuestions(
        undefined, 
        undefined, 
        diffFilter, 
        numQuestions,
        examFilter,
        onlyRepeated
      );

      if (data.length === 0) {
        alert('No questions found matching your specific filter combination. Try selecting "All Exams" or unchecking "Most Repeated Only".');
        setLoading(false);
        return;
      }

      setQuestions(data);
      setCurrentIdx(0);
      setSessionAnswers([]);
      setSelectedOpt(null);
      setHasAnswered(false);
      setIsActive(true);
      setQuestionStartTime(Date.now());
    } catch (e) {
      console.error('Error fetching practice questions', e);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionClick = (optIdx: number) => {
    if (hasAnswered) return;
    setSelectedOpt(optIdx);
    setHasAnswered(true);

    const currentQ = questions[currentIdx];
    const timeSpent = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));
    setSessionAnswers(prev => [
      ...prev,
      { questionId: currentQ._id, selectedAnswer: optIdx, timeSpent }
    ]);
  };

  const nextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOpt(null);
      setHasAnswered(false);
      setQuestionStartTime(Date.now());
    } else {
      finishSession();
    }
  };

  const finishSession = async () => {
    setLoading(true);
    try {
      const examName = selectedExam === 'all' ? 'Government Exam Practice' : selectedExam;
      const record = await api.tests.submitTest('practice', examName, sessionAnswers);
      setSummary({
        score: record.score,
        accuracy: record.accuracy,
        total: questions.length,
        correct: record.correctAnswers
      });
      setIsActive(false);
    } catch (e) {
      console.error('Failed to submit practice stats', e);
    } finally {
      setLoading(false);
    }
  };

  const currentQ = questions[currentIdx];

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8">
      {/* ------------------------------------------------------------- */}
      {/* 1. CONFIGURATION SCREEN */}
      {/* ------------------------------------------------------------- */}
      {!isActive && !summary && (
        <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6 border border-brand-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">Targeted Exam Practice & PYQs</h2>
              <p className="text-xs md:text-sm text-gray-400">Practice questions topic-wise with instant solutions and repeated question highlights</p>
            </div>
          </div>

          <div className="space-y-6 pt-2">
            {/* Target Exam Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                Target Government Exam
              </label>
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                className="w-full p-3.5 rounded-2xl bg-[#0b0717]/80 border border-violet-500/20 text-white text-sm focus:border-brand-500 outline-none"
              >
                <option value="all">🌟 All Government Exams (Mixed Practice)</option>
                <option value="TNPSC Group 4 & VAO">🎯 TNPSC Group 4 & VAO (General Tamil, VAO Land Admin, GS, Math)</option>
                <option value="TNPSC Group 2 & 2A">📜 TNPSC Group 2 & 2A (General Studies, Thirukkural, Aptitude)</option>
                <option value="TNPSC Group 1">🏛️ TNPSC Group 1 (Civil Services, Unit 8/9, Polity, History)</option>
                <option value="SSC CGL & CHSL">💼 SSC CGL & CHSL (Reasoning, Math, GA, English)</option>
                <option value="Banking (IBPS PO & SBI Clerk)">🏦 Banking (IBPS PO, SBI Clerk - Financial & Aptitude)</option>
                <option value="Railway (RRB NTPC & Group D)">🚆 Railway (RRB NTPC, Group D - Science & Math)</option>
                <option value="UPSC Civil Services (IAS/IPS)">🇮🇳 UPSC Civil Services Prelims (Polity, History, Ecology)</option>
              </select>
            </div>

            {/* Most Repeated Questions Filter (Highlight Feature) */}
            <div 
              onClick={() => setOnlyRepeated(!onlyRepeated)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                onlyRepeated
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                  : 'bg-[#0b0717]/60 border-violet-500/15 text-gray-400 hover:border-violet-500/30'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${onlyRepeated ? 'bg-amber-500 text-black font-bold' : 'bg-slate-800 text-gray-400'}`}>
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    Most Repeated Questions Only (அதிகமுறை கேட்கப்பட்ட கேள்விகள்)
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Filter questions that appeared 5+ times in past 10 years of exams (2014-2024)
                  </p>
                </div>
              </div>

              <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                onlyRepeated ? 'bg-amber-500 border-amber-400 text-black' : 'border-slate-600 bg-slate-800'
              }`}>
                {onlyRepeated && <Check className="h-4 w-4 stroke-[3]" />}
              </div>
            </div>

            {/* Difficulty & Question Count */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full p-3.5 rounded-2xl bg-[#0b0717]/80 border border-violet-500/20 text-white text-sm focus:border-brand-500 outline-none"
                >
                  <option value="All">All Difficulties</option>
                  <option value="Easy">Easy (Foundation / Basic)</option>
                  <option value="Medium">Medium (Exam Standard)</option>
                  <option value="Hard">Hard (Advanced / Deciding Questions)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                  Number of Questions
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[5, 7, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNumQuestions(num)}
                      className={`py-3 rounded-2xl text-xs font-bold transition-all border ${
                        numQuestions === num
                          ? 'bg-brand-500 border-brand-500 text-white shadow-md shadow-brand-500/20'
                          : 'bg-[#0b0717]/60 border-violet-500/20 text-gray-400 hover:text-white'
                      }`}
                    >
                      {num} Questions
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={startSession}
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white font-bold text-sm tracking-wide transition-all shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Loading Practice Questions...</span>
              ) : (
                <>
                  <span>Start Practice Session</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. ACTIVE PRACTICE SESSION */}
      {/* ------------------------------------------------------------- */}
      {isActive && currentQ && (
        <div className="space-y-6">
          {/* Header Info */}
          <div className="glass-panel p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 border border-violet-500/20">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="text-xs text-gray-300 font-medium">
                {currentQ.examCategory || selectedExam}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {currentQ.isRepeated && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Flame className="h-3 w-3 text-amber-400" />
                  Repeated {currentQ.repeatCount || 5}x
                </span>
              )}
              {currentQ.pyqDetails && (
                <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                  📌 {currentQ.pyqDetails}
                </span>
              )}
            </div>
          </div>

          {/* Question Card */}
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6 border border-violet-500/15">
            <div className="flex items-center justify-between text-xs text-gray-400 pb-2 border-b border-violet-500/10">
              <span>{currentQ.subject} • {currentQ.topic}</span>
              <span className={`px-2 py-0.5 rounded font-semibold ${
                currentQ.difficulty === 'Easy' ? 'text-emerald-400 bg-emerald-500/10' :
                currentQ.difficulty === 'Medium' ? 'text-amber-400 bg-amber-500/10' : 'text-red-400 bg-red-500/10'
              }`}>
                {currentQ.difficulty}
              </span>
            </div>

            <h3 className="text-base md:text-lg font-medium text-white leading-relaxed font-sans">
              {currentQ.text}
            </h3>

            {/* Options */}
            <div className="space-y-3 pt-2">
              {currentQ.options.map((opt, optIdx) => {
                let btnStyle = 'bg-[#0b0717]/60 border-violet-500/15 text-gray-300 hover:bg-[#0b0717] hover:border-violet-500/30';
                
                if (hasAnswered) {
                  if (optIdx === currentQ.correctAnswer) {
                    btnStyle = 'bg-emerald-500/20 border-emerald-500 text-white shadow-lg shadow-emerald-500/10';
                  } else if (selectedOpt === optIdx) {
                    btnStyle = 'bg-red-500/20 border-red-500 text-white';
                  } else {
                    btnStyle = 'bg-[#0b0717]/40 border-slate-800 text-gray-500 opacity-60';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    onClick={() => handleOptionClick(optIdx)}
                    disabled={hasAnswered}
                    className={`w-full p-4 rounded-2xl text-left text-sm font-medium transition-all flex items-center justify-between border ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`h-7 w-7 rounded-xl flex items-center justify-center text-xs font-bold ${
                        hasAnswered && optIdx === currentQ.correctAnswer
                          ? 'bg-emerald-500 text-white'
                          : hasAnswered && selectedOpt === optIdx
                          ? 'bg-red-500 text-white'
                          : 'bg-slate-800 text-gray-400'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </div>

                    {hasAnswered && optIdx === currentQ.correctAnswer && (
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                    )}
                    {hasAnswered && selectedOpt === optIdx && optIdx !== currentQ.correctAnswer && (
                      <XCircle className="h-4 w-4 text-red-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Solution Feedback */}
            {hasAnswered && (
              <div className="p-5 rounded-2xl bg-violet-500/10 border border-violet-500/20 space-y-2 text-xs animate-in fade-in duration-300">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-brand-300 uppercase tracking-wider">Solution & Analysis:</span>
                  {selectedOpt === currentQ.correctAnswer ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> Correct Answer!
                    </span>
                  ) : (
                    <span className="text-red-400 font-bold flex items-center gap-1">
                      <XCircle className="h-3.5 w-3.5" /> Incorrect
                    </span>
                  )}
                </div>
                <p className="text-gray-200 leading-relaxed font-sans whitespace-pre-line text-sm">
                  {currentQ.explanation}
                </p>
              </div>
            )}

            {/* Action Bar */}
            <div className="pt-4 flex justify-end">
              <button
                onClick={nextQuestion}
                disabled={!hasAnswered}
                className="px-6 py-3 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white font-bold text-xs tracking-wide transition-all shadow-md shadow-brand-500/20 flex items-center gap-2"
              >
                <span>{currentIdx + 1 === questions.length ? 'View Summary' : 'Next Question'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. PRACTICE SUMMARY */}
      {/* ------------------------------------------------------------- */}
      {summary && (
        <div className="glass-panel p-8 rounded-3xl text-center space-y-6 max-w-2xl mx-auto border border-brand-500/30">
          <div className="inline-flex p-3 rounded-2xl bg-brand-500/15 text-brand-300">
            <Award className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Practice Session Completed!</h2>
            <p className="text-xs text-gray-400 mt-1">Here is how you performed in this practice run</p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="p-4 rounded-2xl bg-[#0b0717]/80 border border-violet-500/10">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Correct Answers</span>
              <h4 className="text-2xl font-extrabold text-emerald-400 mt-1">{summary.correct} / {summary.total}</h4>
            </div>
            <div className="p-4 rounded-2xl bg-[#0b0717]/80 border border-violet-500/10">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Accuracy</span>
              <h4 className="text-2xl font-extrabold text-brand-300 mt-1">{summary.accuracy.toFixed(1)}%</h4>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setSummary(null);
                setIsActive(false);
              }}
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all"
            >
              Configure Another Set
            </button>
            <button
              onClick={startSession}
              className="px-6 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs transition-all shadow-md shadow-brand-500/20"
            >
              Practice Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
