import React, { useState } from 'react';
import { useOutletContext, Link, useNavigate } from 'react-router-dom';
import UploadMaterialModal from './UploadMaterialModal';
import {
  Play,
  PlusCircle,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  Award,
  Zap,
  TrendingUp,
  FileText,
  Bookmark,
  Compass,
  CalendarDays,
  Target,
  RefreshCcw,
  Clock,
  BookOpen,
  BarChart2,
  Flame
} from 'lucide-react';
import { useAlert } from '../../hooks/useAlert';

const ExamOSOverview = () => {
  const { workspace, overview, subjects, mutations } = useOutletContext();
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    if (mutations?.refresh) {
      await mutations.refresh();
    }
    setIsRefreshing(false);
  };

  const handleGeneratePlan = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    let wasQueued = false;
    try {
      if (mutations?.generateStudyPlan) {
        const res = await mutations.generateStudyPlan();
        if (res && res.queued) {
          wasQueued = true;
          // Don't disable spinner; socket will notify when done
        } else if (res && !res.success) {
          showAlert(res.error || "Failed to generate plan", "error");
        }
      } else {
        showAlert("Study plan generation mutation is not available.", "error");
      }
    } finally {
      if (!wasQueued) setIsGenerating(false);
    }
  };

  const readinessScore = overview?.readinessScore || workspace.readinessScore || 0;
  const daysLeft = workspace.examDate
    ? Math.max(0, Math.ceil((new Date(workspace.examDate) - new Date()) / (1000 * 60 * 60 * 24)))
    : 'TBD';

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const todayTasks = (workspace.studyPlanItems || [])
    .filter(item => {
      if (item.status !== 'pending') return false;
      if (!item.scheduledFor) return true; // If no date, treat as pending forever
      return new Date(item.scheduledFor) <= endOfToday;
    })
    .slice(0, 3)
    .map(item => ({
      id: item.id,
      type: item.itemType || 'summary',
      title: item.title,
      duration: `${item.estimatedMinutes || 20} mins`,
      urgency: item.priority || 'Medium',
      actionPath: item.itemType === 'quiz' || item.itemType === 'mock' ? 'practice' : 'revision',
      topicId: item.topicId
    }));

  const examDate = workspace.examDate
    ? new Date(workspace.examDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : 'TBD';
  const examStatus = readinessScore >= 85 ? 'Strong' : readinessScore >= 60 ? 'Fairly Ready' : 'Needs Revision';

  const weakTopics = workspace.topicMasteries?.filter(tm => tm.masteryScore < 60) || [];
  const displayWeakTopics = weakTopics;

  const readinessColor = readinessScore >= 80 ? '#10b981' : readinessScore >= 60 ? '#f59e0b' : '#ef4444';
  const readinessLabel = readinessScore >= 80 ? 'Excellent' : readinessScore >= 60 ? 'Healthy' : 'At Risk';

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-5">

      {/* ── HERO COMMAND CENTER ─────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#5b21b6] via-[#6d28d9] to-[#4c1d95] rounded-2xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none translate-x-16 -translate-y-16" />
        <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-purple-300/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Left text */}
          <div className="text-center md:text-left space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-wider">
              <Sparkles size={11} className="text-purple-300 animate-pulse" /> Command Center
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
              Your {workspace.courseCode || workspace.title || 'Course'} Exam<br />
              is in <span className="text-[#ffd60a]">{daysLeft} {daysLeft !== 'TBD' ? 'days.' : ''}</span>
            </h1>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <Link to="practice" className="px-5 py-2.5 bg-[#ffd60a] hover:bg-[#ffea00] text-zinc-950 rounded-xl text-xs font-black uppercase tracking-widest transition flex items-center gap-2 shadow-md">
                <Play size={11} className="fill-current" /> Resume Last Session
              </Link>
              <Link to="planner" className="px-5 py-2.5 bg-purple-900/40 hover:bg-purple-800/50 border border-purple-400/30 text-white rounded-xl text-xs font-black uppercase tracking-widest transition flex items-center gap-2">
                Generate Study Plan
              </Link>
            </div>
          </div>

          {/* Right: Readiness ring */}
          <div className="bg-white/10 border border-white/15 backdrop-blur-md px-6 py-5 rounded-2xl flex flex-col items-center min-w-[130px] text-center shadow-lg shrink-0">
            <p className="text-[9px] text-purple-200 font-black uppercase tracking-widest mb-2">Readiness</p>
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path className="text-white/10" strokeWidth="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#ffd60a]" strokeDasharray={`${readinessScore}, 100`} strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <span className="absolute text-xs font-black text-white font-mono">{readinessScore}%</span>
            </div>
            <p className="text-[9px] text-purple-200 font-semibold mt-2">{readinessLabel}</p>
          </div>
        </div>
      </div>

      {/* ── MAIN TWO-COLUMN GRID ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

        {/* ══ LEFT COLUMN (2/3) ══════════════════════════════════════════ */}
        <div className="lg:col-span-2 flex flex-col gap-5">

          {/* MINI STATS ROW — sits at the very top of left column */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Days until exam */}
            <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/20 text-[#5b21b6] dark:text-purple-400 shrink-0">
                <Clock size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[8px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-widest leading-none">Days Left</p>
                <p className="text-xl font-black text-zinc-800 dark:text-zinc-100 font-mono mt-0.5">{daysLeft}</p>
              </div>
            </div>
            {/* Active subjects */}
            <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-500 dark:text-blue-400 shrink-0">
                <BookOpen size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[8px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-widest leading-none">Subjects</p>
                <p className="text-xl font-black text-zinc-800 dark:text-zinc-100 font-mono mt-0.5">{(subjects?.list?.length || 5).toString().padStart(2, '0')}</p>
              </div>
            </div>
            {/* Streak */}
            <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 dark:text-rose-400 shrink-0">
                <Flame size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[8px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-widest leading-none">Streak</p>
                <p className="text-xl font-black text-zinc-800 dark:text-zinc-100 font-mono mt-0.5">{workspace?.streak || 0} <span className="text-xs">🔥</span></p>
              </div>
            </div>
            {/* Practice done */}
            <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 dark:text-emerald-400 shrink-0">
                  <BarChart2 size={15} />
                </div>
                <p className="text-[8px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-widest leading-none">Practice</p>
              </div>
              <div>
                <p className="text-xl font-black text-zinc-800 dark:text-zinc-100 font-mono">{overview?.quizSuccessRate || 0}%</p>
                <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${overview?.quizSuccessRate || 0}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* TODAY'S EXAM FOCUS */}
          <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-black text-zinc-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4 text-purple-500 animate-pulse" /> Today's Exam Focus
                </h3>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium mt-0.5">Recommended pipeline based on your mastery gaps</p>
              </div>
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-1 text-[10px] font-black text-purple-600 dark:text-purple-400 hover:underline cursor-pointer uppercase tracking-wider disabled:opacity-50 shrink-0"
              >
                {isRefreshing ? (
                  <>
                    <RefreshCcw className="w-3 h-3 animate-spin" />
                    <span>Syncing...</span>
                  </>
                ) : (
                  <span>Refresh</span>
                )}
              </button>
            </div>
            <div className="space-y-2.5">
              {todayTasks.length > 0 ? (
                todayTasks.map((task, index) => (
                  <div key={task.id} className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-[#1a1133] rounded-xl border border-zinc-100 dark:border-[#2c204d]/40 hover:border-purple-400/40 transition-all duration-200">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${task.type === 'quiz' ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400' :
                        task.type === 'flashcard' ? 'bg-purple-100 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400' :
                          'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                        }`}>
                        {index + 1}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-black text-zinc-800 dark:text-zinc-200 truncate">{task.title}</p>
                        <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wide mt-0.5">
                          Est: {task.duration} • <span className={task.urgency === 'High' ? 'text-rose-500' : 'text-amber-500'}>{task.urgency} Priority</span>
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const isPractice = task.type === 'quiz' || task.type === 'mock';
                        const state = isPractice
                          ? { autoStartQuiz: true, title: task.title, topicId: task.topicId, studyPlanItemId: task.id }
                          : { autoOpenRevision: true, itemType: task.type, title: task.title, topicId: task.topicId, studyPlanItemId: task.id };
                        navigate(task.actionPath, { state });
                      }}
                      className="ml-3 flex items-center justify-center p-1.5 rounded-lg bg-purple-50 dark:bg-[#150d2c] text-purple-600 dark:text-purple-400 hover:bg-purple-600 hover:text-white dark:hover:bg-purple-600 transition-colors border border-zinc-200 dark:border-[#2c204d]/50 shrink-0"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 px-4 border border-dashed border-zinc-200 dark:border-[#2c204d]/40 rounded-xl space-y-3">
                  <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">No study tasks scheduled for today</p>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 leading-relaxed max-w-sm mx-auto">
                    Generate an AI Study Plan to construct your custom preparation track.
                  </p>
                  <button
                    onClick={handleGeneratePlan}
                    disabled={isGenerating}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5b21b6] hover:bg-purple-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCcw className="w-3.5 h-3.5 animate-spin" />
                        <span>Synthesizing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-[#ffd60a]" />
                        <span>Generate AI Study Plan</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* EXAM TIMELINE */}
          <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-zinc-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-blue-500" /> Exam Timeline
              </h3>
              <button onClick={() => navigate('planner')} className="text-[10px] font-black text-purple-600 dark:text-purple-400 hover:underline cursor-pointer uppercase tracking-wider shrink-0">
                View Planner
              </button>
            </div>
            {/* Timeline item */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-zinc-50 dark:bg-[#1a1133] rounded-xl border border-zinc-100 dark:border-[#2c204d]/40 gap-4">
              <div className="flex items-center gap-4">
                {/* Days bubble */}
                <div className="w-14 h-14 rounded-xl bg-purple-50 dark:bg-[#211145] flex flex-col items-center justify-center border border-purple-100 dark:border-purple-500/20 shrink-0">
                  <span className="text-[7px] text-purple-500 dark:text-purple-400 font-black uppercase leading-none">DAYS</span>
                  <span className="text-lg font-black text-purple-600 dark:text-purple-400 leading-tight">{daysLeft}</span>
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-800 dark:text-zinc-200">{workspace.courseTitle || workspace.title}</h4>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">{workspace.courseCode || 'N/A'}</p>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Exam Date: {examDate}</p>
                </div>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-3">
                <span className={`inline-block text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider shrink-0 ${examStatus === 'Strong' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' :
                  examStatus === 'Fairly Ready' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400' :
                    'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                  }`}>
                  {examStatus} ({readinessScore}%)
                </span>
                <button
                  onClick={() => navigate('subjects')}
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-[#211145] dark:hover:bg-[#2c204d] text-[10px] font-black uppercase tracking-wider rounded-xl border border-zinc-200 dark:border-purple-500/20 text-zinc-700 dark:text-purple-300 transition-all cursor-pointer shrink-0"
                >
                  Workspace
                </button>
              </div>
            </div>
          </div>

          {/* QUICK REVISION TOOLS */}
          <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 shadow-sm">
            <h3 className="text-sm font-black text-zinc-800 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Compass className="w-4 h-4 text-purple-500" /> Quick Revision Tools
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { to: 'subjects', icon: PlusCircle, color: 'text-purple-500', hoverBg: 'hover:bg-purple-50 dark:hover:bg-purple-900/10 hover:border-purple-300 dark:hover:border-purple-500/30', label: 'Upload Notes', action: () => setIsUploadModalOpen(true) },
                { to: 'planner', icon: CalendarDays, color: 'text-emerald-500', hoverBg: 'hover:bg-emerald-50 dark:hover:bg-emerald-900/10 hover:border-emerald-300 dark:hover:border-emerald-500/30', label: 'Build Plan' },
                { to: 'practice', icon: Target, color: 'text-rose-500', hoverBg: 'hover:bg-rose-50 dark:hover:bg-rose-900/10 hover:border-rose-300 dark:hover:border-rose-500/30', label: 'Timed Mock' },
                { to: 'revision', icon: RefreshCcw, color: 'text-violet-500', hoverBg: 'hover:bg-violet-50 dark:hover:bg-violet-900/10 hover:border-violet-300 dark:hover:border-violet-500/30', label: 'Flashcards' },
              ].map(({ to, icon: Icon, color, hoverBg, label, action }) => (
                action ? (
                  <button key={to} onClick={action} className={`p-4 bg-zinc-50 dark:bg-[#1a1133] ${hoverBg} rounded-xl border border-zinc-100 dark:border-[#2c204d]/40 text-center transition-all duration-200 group`}>
                    <Icon className={`w-5 h-5 ${color} mx-auto mb-2 group-hover:scale-110 transition-transform`} />
                    <p className="text-[10px] font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300">{label}</p>
                  </button>
                ) : (
                  <Link key={to} to={to} className={`p-4 bg-zinc-50 dark:bg-[#1a1133] ${hoverBg} rounded-xl border border-zinc-100 dark:border-[#2c204d]/40 text-center transition-all duration-200 group`}>
                    <Icon className={`w-5 h-5 ${color} mx-auto mb-2 group-hover:scale-110 transition-transform`} />
                    <p className="text-[10px] font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300">{label}</p>
                  </Link>
                )
              ))}
            </div>
          </div>
        </div>

        {/* ══ RIGHT COLUMN (1/3) ═════════════════════════════════════════ */}
        <div className="flex flex-col gap-5">

          {/* READINESS INSIGHTS */}
          <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 shadow-sm">
            <h3 className="text-sm font-black text-zinc-800 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" /> Readiness Insights
            </h3>

            <div className="space-y-3">
              {/* Readiness arc row */}
              <div className="flex items-center gap-4 p-4 bg-zinc-50 dark:bg-[#1a1133] rounded-xl border border-zinc-100 dark:border-[#2c204d]/40 shadow-inner">
                <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path className="text-zinc-200 dark:text-zinc-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path strokeDasharray={`${Math.max(readinessScore, 1)}, 100`} strokeWidth="3" strokeLinecap="round" stroke={readinessColor} fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <span className="absolute text-xs font-black text-zinc-800 dark:text-zinc-200 font-mono">{readinessScore}%</span>
                </div>
                <div>
                  <p className="text-sm font-black text-zinc-800 dark:text-zinc-200">Overall Readiness</p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold mt-0.5">
                    {readinessScore >= 80 ? 'Excellent — keep it up!' : readinessScore >= 60 ? 'Healthy — push harder' : 'Needs urgent attention'}
                  </p>
                </div>
              </div>

              {/* Insight rows */}
              <div className="space-y-2">
                {[
                  { Icon: TrendingUp, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-500/20', label: 'Consistency', value: `${overview?.totalStudyMinutes || 0} mins Studied` },
                  { Icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-500/20', label: 'Urgency', value: `${displayWeakTopics.length} Critical Topics` },
                  { Icon: Award, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-500/20', label: 'Performance', value: `Quiz Success (${overview?.quizSuccessRate || 0}%)` },
                ].map(({ Icon, color, bg, label, value }) => (
                  <div key={label} className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-[#1a1133] rounded-xl border border-zinc-100 dark:border-[#2c204d]/40">
                    <div className={`p-2 rounded-lg ${bg} ${color} shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{label}</p>
                      <p className="text-xs font-black text-zinc-800 dark:text-zinc-200 mt-0.5">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* WEAK TOPICS RADAR */}
          <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-zinc-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" /> Weak Topics
              </h3>
              <span className="text-[9px] font-black text-rose-500 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-500/20 px-2 py-0.5 rounded-full uppercase">
                {displayWeakTopics.length} flagged
              </span>
            </div>
            <div className="space-y-2.5">
              {displayWeakTopics.map((item, idx) => (
                <div key={idx} className="bg-zinc-50 dark:bg-[#1a1133] p-3 rounded-xl border border-zinc-100 dark:border-[#2c204d]/40 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[11px] font-black text-zinc-800 dark:text-zinc-200 leading-snug">{item.topic?.name}</span>
                    <span className={`text-[10px] font-black shrink-0 px-1.5 py-0.5 rounded-md ${item.masteryScore < 40
                      ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                      : 'bg-amber-100 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400'
                      }`}>
                      {item.masteryScore}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.masteryScore < 40 ? 'bg-rose-500' : 'bg-amber-500'}`}
                      style={{ width: `${item.masteryScore}%` }}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => navigate('practice')} className="flex-1 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 text-[9px] font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer">
                      Quiz Drill
                    </button>
                    <button onClick={() => navigate('revision')} className="flex-1 py-1.5 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/20 dark:hover:bg-purple-950/30 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20 text-[9px] font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer">
                      Summarize
                    </button>
                  </div>
                </div>
              ))}
              {displayWeakTopics.length === 0 && (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4 rounded-xl border border-emerald-100 dark:border-emerald-500/20 text-center">
                  <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">Looking great!</p>
                  <p className="text-[10px] text-emerald-500 dark:text-emerald-500 mt-1">Take some quizzes to identify potential weak spots.</p>
                </div>
              )}
            </div>
          </div>

          {/* CONTINUE REVISION */}
          <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 shadow-sm">
            <h3 className="text-sm font-black text-zinc-800 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-purple-500" /> Continue Revision
            </h3>
            <div className="p-3.5 bg-zinc-50 dark:bg-[#1a1133] rounded-xl border border-zinc-100 dark:border-[#2c204d]/40 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-200/50 dark:border-purple-500/20">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-black text-zinc-800 dark:text-zinc-200">Active Flashcards Stack</h4>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5 font-semibold">
                  {workspace?.flashcardDecks?.length > 0 
                    ? `Resume ${workspace.flashcardDecks.reduce((acc, deck) => acc + (deck.flashcards?.length || 0), 0)} cards in ${workspace.flashcardDecks[0].title || 'General Knowledge'}.` 
                    : 'No cards available. Generate some!'}
                </p>
                <button
                  onClick={() => navigate('revision')}
                  className="mt-2.5 px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[9px] font-black uppercase tracking-widest rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" /> Resume Now
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      <UploadMaterialModal 
        isOpen={isUploadModalOpen} 
        workspaceId={workspace?.id}
        onClose={() => setIsUploadModalOpen(false)} 
        onUploadSuccess={() => {
          if (mutations?.refresh) mutations.refresh();
        }}
      />
    </div>
  );
};

export default ExamOSOverview;
