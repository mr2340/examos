import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useAlert } from '../../hooks/useAlert';

const ExamMockSimulator = ({ questions, durationMinutes, onSubmit, onCancel }) => {
  const { showConfirm } = useAlert();
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (timeLeft <= 0) {
      onSubmit(answers, 0); // Force submit
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, answers, onSubmit]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelect = (option) => {
    setAnswers(prev => ({ ...prev, [questions[currentIndex].id]: option }));
  };

  const currentQ = questions[currentIndex];
  const isAnswered = !!answers[currentQ?.id];

  const handleSubmit = () => {
    showConfirm("Are you sure you want to submit your exam early?", () => {
      onSubmit(answers, timeLeft);
    });
  };

  if (!questions || questions.length === 0) return null;

  const isLowTime = timeLeft < 300; // Less than 5 minutes

  return (
    <div className="fixed inset-0 z-[100] bg-zinc-50 dark:bg-[#0b0716] flex flex-col font-sans">
      {/* Header / Proctor Bar */}
      <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-[#150d2c] border-b border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-black uppercase tracking-widest rounded-full">
            Exam in Progress
          </div>
          <h1 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Mock Exam Simulation</h1>
        </div>
        
        <div className={`flex items-center gap-3 px-4 py-2 rounded-xl font-mono text-xl font-black ${isLowTime ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 animate-pulse' : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'}`}>
          <Clock className="w-5 h-5" />
          {formatTime(timeLeft)}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Question Nav */}
        <div className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#110a20] p-4 overflow-y-auto hidden md:block">
          <h3 className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4">Question Navigator</h3>
          <div className="grid grid-cols-4 gap-2">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                className={`aspect-square flex items-center justify-center rounded-lg text-xs font-bold transition-all ${
                  currentIndex === idx 
                    ? 'ring-2 ring-purple-500 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                    : answers[q.id]
                    ? 'bg-zinc-800 text-white dark:bg-zinc-700'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
          <div className="mt-8 space-y-4">
            <button 
              onClick={handleSubmit}
              className="w-full py-3 bg-[#5b21b6] hover:bg-purple-700 text-white rounded-xl text-[11px] font-black uppercase tracking-widest transition-colors shadow-md"
            >
              Submit Exam
            </button>
            <button 
              onClick={onCancel}
              className="w-full py-3 bg-transparent border border-zinc-300 dark:border-zinc-700 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 rounded-xl text-[11px] font-black uppercase tracking-widest transition-colors"
            >
              Abort Exam
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-12">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="flex justify-between items-center mb-8">
              <span className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Question {currentIndex + 1} of {questions.length}</span>
              <span className="px-3 py-1 bg-zinc-200/50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 rounded-lg text-[10px] font-black uppercase tracking-widest">
                {currentQ.topic || 'General Topic'}
              </span>
            </div>

            <h2 className="text-2xl font-medium text-zinc-900 dark:text-white leading-relaxed">
              {currentQ.prompt}
            </h2>

            <div className="space-y-3 mt-8">
              {currentQ.options?.map((opt, i) => {
                const isSelected = answers[currentQ.id] === opt;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelect(opt)}
                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between ${
                      isSelected 
                        ? 'border-[#5b21b6] bg-purple-50 dark:bg-purple-900/10 text-purple-900 dark:text-purple-100 shadow-sm'
                        : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#150d2c] hover:border-purple-300 dark:hover:border-purple-500/50 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span className="text-[15px] font-medium leading-relaxed">{opt}</span>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-[#5b21b6] bg-[#5b21b6]' : 'border-zinc-300 dark:border-zinc-700'}`}>
                      {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between items-center pt-8 border-t border-zinc-200 dark:border-zinc-800 mt-12">
              <button
                onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                disabled={currentIndex === 0}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" /> Previous
              </button>
              
              {currentIndex === questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  className="flex items-center gap-2 px-8 py-3 bg-[#5b21b6] hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition-colors shadow-lg"
                >
                  Submit Exam <CheckCircle2 className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
                  className="flex items-center gap-2 px-8 py-3 bg-zinc-900 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-black rounded-xl font-bold text-sm transition-colors"
                >
                  Next <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamMockSimulator;
