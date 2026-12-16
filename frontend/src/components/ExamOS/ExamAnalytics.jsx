import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { 
  BarChart2, 
  TrendingUp, 
  Activity, 
  Clock, 
  Target, 
  Award,
  Calendar,
  Zap,
  BookOpen
} from 'lucide-react';

const ExamAnalytics = () => {
  const { overview, analytics } = useOutletContext();
  const readinessScore = overview?.readinessScore || 0;
  const totalStudyMinutes = overview?.totalStudyMinutes || 0;
  const quizSuccessRate = overview?.quizSuccessRate || 0;
  const cardsReviewed = analytics?.cardsReviewed || 0;
  const calibration = analytics?.confidenceCalibration || {
    accurateKnown: 0,
    luckyGuesses: 0,
    carelessErrors: 0
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      
      {/* HEADER CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-[#5b21b6] dark:text-purple-400 flex items-center justify-center shrink-0 border border-transparent dark:border-purple-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-wider">Readiness Index</p>
            <h4 className="text-lg font-black text-zinc-850 dark:text-zinc-200 font-mono mt-0.5">{readinessScore}%</h4>
          </div>
        </div>

        <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-transparent dark:border-emerald-500/20">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-wider">Study Duration</p>
            <h4 className="text-lg font-black text-zinc-850 dark:text-zinc-200 font-mono mt-0.5">{totalStudyMinutes} Mins</h4>
          </div>
        </div>

        <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-transparent dark:border-rose-500/20">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-wider">Average Score</p>
            <h4 className="text-lg font-black text-zinc-850 dark:text-zinc-200 font-mono mt-0.5">{quizSuccessRate}%</h4>
          </div>
        </div>

        <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0 border border-transparent dark:border-violet-500/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-wider">Cards Studied</p>
            <h4 className="text-lg font-black text-zinc-850 dark:text-zinc-200 font-mono mt-0.5">{cardsReviewed}</h4>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* READINESS INDEX TREND (COL-SPAN 2) */}
        <div className="lg:col-span-2 bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider mb-2">Readiness Trend</h3>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Longitudinal analysis of quiz scores and flashcard intervals</p>
          </div>

          {/* CUSTOM SVG CHART */}
          <div className="my-6">
            <svg viewBox="0 0 500 180" className="w-full h-auto">
              <defs>
                <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" className="stroke-zinc-200 dark:stroke-purple-900/20" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="40" y1="70" x2="480" y2="70" className="stroke-zinc-200 dark:stroke-purple-900/20" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="40" y1="120" x2="480" y2="120" className="stroke-zinc-200 dark:stroke-purple-900/20" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="40" y1="160" x2="480" y2="160" className="stroke-zinc-200 dark:stroke-[#2c204d]/40" strokeWidth="1" />

              {/* Area path */}
              <path d="M 40 160 L 40 120 L 120 100 L 200 80 L 280 85 L 360 55 L 440 30 L 480 30 L 480 160 Z" fill="url(#chart-grad)" />

              {/* Line path */}
              <path d="M 40 120 L 120 100 L 200 80 L 280 85 L 360 55 L 440 30 L 480 30" fill="none" className="stroke-[#5b21b6] dark:stroke-purple-500" strokeWidth="3" strokeLinecap="round" />

              {/* Data points */}
              <circle cx="40" cy="120" r="4" className="fill-white stroke-purple-500" strokeWidth="2" />
              <circle cx="120" cy="100" r="4" className="fill-white stroke-purple-500" strokeWidth="2" />
              <circle cx="200" cy="80" r="4" className="fill-white stroke-purple-500" strokeWidth="2" />
              <circle cx="280" cy="85" r="4" className="fill-white stroke-purple-500" strokeWidth="2" />
              <circle cx="360" cy="55" r="4" className="fill-white stroke-purple-500" strokeWidth="2" />
              <circle cx="440" cy="30" r="4" className="fill-white stroke-purple-500" strokeWidth="2" />
              
              {/* X Axis Labels */}
              <text x="40" y="175" className="fill-zinc-400 font-mono text-[9px] text-center" textAnchor="middle">Wk 1</text>
              <text x="120" y="175" className="fill-zinc-400 font-mono text-[9px] text-center" textAnchor="middle">Wk 2</text>
              <text x="200" y="175" className="fill-zinc-400 font-mono text-[9px] text-center" textAnchor="middle">Wk 3</text>
              <text x="280" y="175" className="fill-zinc-400 font-mono text-[9px] text-center" textAnchor="middle">Wk 4</text>
              <text x="360" y="175" className="fill-zinc-400 font-mono text-[9px] text-center" textAnchor="middle">Wk 5</text>
              <text x="440" y="175" className="fill-zinc-400 font-mono text-[9px] text-center" textAnchor="middle">Wk 6</text>

              {/* Y Axis Labels */}
              <text x="30" y="23" className="fill-zinc-400 font-mono text-[9px]" textAnchor="end">100%</text>
              <text x="30" y="73" className="fill-zinc-400 font-mono text-[9px]" textAnchor="end">50%</text>
              <text x="30" y="123" className="fill-zinc-400 font-mono text-[9px]" textAnchor="end">20%</text>
            </svg>
          </div>
        </div>

        {/* STUDY PATTERN COMPARISONS (COL-SPAN 1) */}
        <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider mb-2">Confidence Calibration</h3>
            <p className="text-xs text-zinc-455 dark:text-zinc-500 font-medium">Measures accuracy compared to guessed questions</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300">
                <span>Accurate Answers (Known)</span>
                <span>{calibration.accurateKnown}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-100 dark:bg-[#0b0716] rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${calibration.accurateKnown}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300">
                <span>Lucky Guesses (Unknown)</span>
                <span>{calibration.luckyGuesses}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-100 dark:bg-[#0b0716] rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: `${calibration.luckyGuesses}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300">
                <span>Careless Errors</span>
                <span>{calibration.carelessErrors}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-100 dark:bg-[#0b0716] rounded-full overflow-hidden">
                <div className="h-full bg-rose-500" style={{ width: `${calibration.carelessErrors}%` }} />
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default ExamAnalytics;
