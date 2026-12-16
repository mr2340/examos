import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar, 
  Sparkles, 
  Clock, 
  Flame, 
  Timer, 
  Plus, 
  GraduationCap,
  AlertCircle,
  BookOpen,
  CheckCircle,
  Book,
  Play,
  Layers,
  Download,
  AlertTriangle,
  Activity,
  BarChart,
  Target
} from 'lucide-react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { useAlert } from '../../hooks/useAlert';

const IconMap = {
  AlertCircle: <AlertCircle className="w-5 h-5 fill-current" />,
  BookOpen: <BookOpen className="w-5 h-5 fill-current" />,
  CheckCircle: <CheckCircle className="w-5 h-5 fill-current" />,
  Book: <Book className="w-5 h-5 fill-current" />
};

const ExamPlanner = () => {
  const { workspace, overview, planner, mutations, token } = useOutletContext();
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);
  const [timeLeftStr, setTimeLeftStr] = useState('00:00:00');
  const [simulateFinalHour, setSimulateFinalHour] = useState(false);
  const [isFinalHour, setIsFinalHour] = useState(false);

  // Group timeline items by their stage/description
  const journeyStages = useMemo(() => {
    if (!planner.timeline || planner.timeline.length === 0) return [];
    
    // Check if we have the new T-Minus format
    const hasStages = planner.timeline.some(item => item.desc && (item.desc.includes('T-') || item.desc.includes('Final Hour Protocol') || item.desc.includes('Day ')));
    
    if (!hasStages) {
      // Fallback: group everything under "Current Objectives"
      return [{ stageName: "Current Objectives", items: planner.timeline }];
    }
    
    const stages = {};
    planner.timeline.forEach(item => {
      const stage = item.desc || "General Study";
      if (!stages[stage]) stages[stage] = [];
      stages[stage].push(item);
    });
    
    // Sort by priority (which holds our order) or fallback
    return Object.keys(stages).map(stageName => ({
      stageName,
      items: stages[stageName].sort((a, b) => parseInt(a.priority || "0") - parseInt(b.priority || "0"))
    })).sort((a, b) => {
      if (a.stageName === 'Final Hour Protocol') return 1;
      if (b.stageName === 'Final Hour Protocol') return -1;
      const aItems = a.items;
      const bItems = b.items;
      return parseInt(aItems[0]?.priority || "0") - parseInt(bItems[0]?.priority || "0");
    });
  }, [planner.timeline]);

  const handleTimelineItemClick = (item) => {
    if (item.status === 'completed' || item.status === 'done') return;

    const isPractice = item.itemType === 'quiz' || item.itemType === 'mock';
    const actionPath = isPractice ? 'practice' : 'revision';

    const state = isPractice
      ? { autoStartQuiz: true, title: item.title, topicId: item.topicId, studyPlanItemId: item.realId }
      : { autoOpenRevision: true, itemType: item.itemType || 'summary', title: item.title, topicId: item.topicId, studyPlanItemId: item.realId };

    navigate(`../${actionPath}`, { state });
  };

  const readinessScore = overview?.readinessScore || workspace?.readinessScore || 0;

  useEffect(() => {
    if (!workspace?.examDate) {
      setTimeLeftStr('TBD');
      return;
    }
    const updateTimer = () => {
      if (simulateFinalHour) {
        setTimeLeftStr('06:45:12'); // Mock short time
        setIsFinalHour(true);
        return;
      }
      
      const examTime = new Date(workspace.examDate).getTime();
      const now = new Date().getTime();
      const diff = examTime - now;
      if (diff <= 0) {
        setTimeLeftStr('00:00:00');
        setIsFinalHour(true);
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      const totalHours = days * 24 + hours;
      setTimeLeftStr(`${totalHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      setIsFinalHour(totalHours < 24);
    };
    
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [workspace?.examDate, simulateFinalHour]);

  const handleGeneratePlan = async () => {
    setGenerating(true);
    let wasQueued = false;
    try {
      const res = await fetch(`/api/examos/workspaces/${workspace.id}/planner/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.queued) {
        wasQueued = true;
        // Keep spinning; socket will clear state via page reload
      } else if (data.success) {
        if (mutations?.refresh) mutations.refresh();
      } else {
        showAlert(data.error || "Failed to generate plan", "error");
      }
    } catch (err) {
      console.error(err);
      showAlert("Network error generating plan.", "error");
    } finally {
      if (!wasQueued) setGenerating(false);
    }
  };

  const handleAddExam = async () => {
    const title = prompt("Enter a title for your new study task:");
    if (!title) return;
    
    try {
      await fetch(`/api/examos/workspaces/${workspace.id}/planner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, priority: 'high' })
      });
      if (mutations?.refresh) mutations.refresh();
    } catch(err) {
      showAlert("Error adding task", "error");
    }
  };

  const handleApplyRecommendation = async () => {
    const weakTopic = overview?.weakAreas?.[0];
    if (!weakTopic || weakTopic === 'Not enough data yet') return showAlert("No weak topics found yet! Generate some insights first.", "error");
    try {
      await fetch(`/api/examos/workspaces/${workspace.id}/planner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title: `Review Weak Area: ${weakTopic}`, priority: 'high', description: 'Smart recommendation task' })
      });
      showAlert(`Smart task for ${weakTopic} added to your schedule!`, "success");
      if (mutations?.refresh) mutations.refresh();
    } catch(err) {
      showAlert("Error applying recommendation", "error");
    }
  };

  const handleExportCalendar = () => {
    if (!planner.timeline || planner.timeline.length === 0) {
      return showAlert("No schedule available to export.", "error");
    }

    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//ExamOS//Study Plan//EN\n";

    planner.timeline.forEach(item => {
      if (item.status === 'completed' || item.status === 'done') return;
      
      const today = new Date();
      let hours = 9;
      let minutes = 0;
      if (item.time) {
        const timeMatch = item.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (timeMatch) {
          hours = parseInt(timeMatch[1], 10);
          minutes = parseInt(timeMatch[2], 10);
          if (timeMatch[3].toUpperCase() === 'PM' && hours < 12) hours += 12;
          if (timeMatch[3].toUpperCase() === 'AM' && hours === 12) hours = 0;
        }
      }
      
      const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes);
      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
      
      const formatICSDate = (date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      };

      icsContent += "BEGIN:VEVENT\n";
      icsContent += `DTSTART:${formatICSDate(startDate)}\n`;
      icsContent += `DTEND:${formatICSDate(endDate)}\n`;
      icsContent += `SUMMARY:${item.title}\n`;
      icsContent += `DESCRIPTION:${item.desc || ''}\n`;
      icsContent += "BEGIN:VALARM\nACTION:DISPLAY\nDESCRIPTION:Reminder\nTRIGGER:-PT15M\nEND:VALARM\n";
      icsContent += "END:VEVENT\n";
    });

    icsContent += "END:VCALENDAR";

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'study_plan.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">Exam Planner</h1>
          <p className="text-sm text-zinc-500 font-medium mt-1">Manage Your Schedule</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button 
            onClick={handleAddExam}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-purple-200 dark:border-purple-900 text-purple-700 dark:text-purple-400 bg-white dark:bg-[#1a1133] hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all duration-300 hover:scale-[1.02] active:scale-95 font-bold text-sm shadow-sm hover:shadow-md"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" /> Add Task
          </button>
          <button 
            onClick={handleExportCalendar}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 bg-white dark:bg-[#1a1133] hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all duration-300 hover:scale-[1.02] active:scale-95 font-bold text-sm shadow-sm hover:shadow-md"
          >
            <Download className="w-4 h-4" /> Export ICS
          </button>
          <button 
            onClick={handleGeneratePlan}
            disabled={generating}
            className={`group flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-white transition-all duration-300 font-bold text-sm shadow-sm hover:shadow-md hover:shadow-purple-500/20 ${
              generating 
                ? 'bg-purple-800 cursor-not-allowed scale-95 opacity-90' 
                : 'bg-[#5b21b6] hover:bg-[#4c1d95] hover:scale-[1.02] active:scale-95'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${generating ? 'animate-ping' : 'animate-pulse group-hover:animate-spin'}`} /> 
            {generating ? 'Calibrating...' : 'Generate AI Plan'}
          </button>
        </div>
      </div>

      {isFinalHour ? (
        <div className="bg-[#0b0716] rounded-3xl border border-red-500/30 p-8 md:p-12 shadow-[0_0_50px_-12px_rgba(239,68,68,0.2)] flex flex-col items-center justify-center text-center relative overflow-hidden animate-fadeIn">
          <div className="absolute inset-0 bg-red-500/5 mix-blend-overlay pointer-events-none"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-red-500/10 blur-[100px] rounded-full pointer-events-none"></div>
          
          <AlertTriangle className="w-16 h-16 text-red-500 mb-6 animate-pulse" />
          
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-black uppercase tracking-[0.3em] px-4 py-1.5 rounded-full mb-4">
            Critical Review Mode
          </div>
          
          <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight mb-2">Final Hour Protocol</h2>
          <p className="text-red-300 font-semibold mb-10 max-w-lg mx-auto">
            Exam begins in <span className="font-mono font-bold text-white">{timeLeftStr}</span>. Standard planning is disabled. It's time for rapid-fire review of your weakest topics.
          </p>

          <div className="w-full max-w-xl bg-black/40 border border-red-500/20 rounded-2xl p-6 mb-10 text-left">
            <h3 className="text-sm font-black text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Target className="w-4 h-4 text-red-500" /> Mission Critical Topics
            </h3>
            <div className="space-y-3">
              {(overview?.weakAreas || []).slice(0, 3).map((wa, i) => (
                <div key={i} className="flex justify-between items-center bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                  <span className="text-sm font-semibold text-zinc-300">{wa}</span>
                  <span className="text-[10px] font-black text-red-400 uppercase tracking-widest bg-red-500/10 px-2 py-1 rounded-md">At Risk</span>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={() => navigate('../revision', { state: { autoStartFinalHour: true } })}
            className="group relative px-8 py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black uppercase tracking-widest text-lg transition-all shadow-[0_0_20px_-5px_rgba(239,68,68,0.5)] hover:shadow-[0_0_30px_-5px_rgba(239,68,68,0.8)] hover:scale-105 active:scale-95"
          >
            <span className="relative z-10 flex items-center gap-3">
              Initiate Rapid Fire <Flame className="w-5 h-5 group-hover:animate-bounce" />
            </span>
          </button>
        </div>
      ) : (
        <>
          {/* SMART RECOMMENDATION BANNER */}
          <div className="group bg-[#5b21b6] rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 transform hover:-translate-y-0.5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-purple-200 text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
                  Smart Recommendation <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-purple-300"></span></span>
                </p>
                <p className="text-white font-medium text-sm md:text-base">
                  Focus on {(!overview?.weakAreas || overview?.weakAreas?.[0] === 'Not enough data yet') ? 'your topics' : overview.weakAreas[0]} to improve your readiness score.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button 
                onClick={() => setSimulateFinalHour(!simulateFinalHour)}
                className="w-full md:w-auto px-4 py-2 border border-purple-400/30 hover:bg-white/10 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
              >
                {simulateFinalHour ? 'Exit Final Hour' : 'Simulate Final Hour'}
              </button>
              <button 
                onClick={handleApplyRecommendation}
                className="w-full md:w-auto px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-sm transition-all duration-300 hover:scale-105 active:scale-95 whitespace-nowrap overflow-hidden relative group/btn"
              >
                <span className="relative z-10">Apply Now</span>
                <div className="absolute inset-0 h-full w-0 bg-white/10 transition-all duration-300 ease-out group-hover/btn:w-full z-0"></div>
              </button>
            </div>
          </div>

          {/* ANALYTICS DASHBOARD */}
          {overview?.topicMasteries && overview.topicMasteries.length > 0 && (
            <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-black text-zinc-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
                  <BarChart className="w-5 h-5 text-[#5b21b6] dark:text-purple-400" /> Topic Mastery Curves
                </h3>
                <span className="text-[10px] font-bold bg-zinc-100 dark:bg-[#0b0716] text-zinc-500 px-3 py-1 rounded-full uppercase tracking-widest border border-zinc-200 dark:border-[#2c204d]">
                  Live Analytics
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {overview.topicMasteries.map((tm, idx) => {
                  const score = tm.masteryScore || 0;
                  const color = score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-500';
                  const bgLight = score >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30' : score >= 50 ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30' : 'bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/30';
                  return (
                    <div key={idx} className={`p-4 rounded-2xl border ${bgLight}`}>
                      <div className="flex justify-between items-start mb-3">
                        <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-2 leading-snug pr-2">{tm.topic.name}</p>
                        <span className={`text-[10px] font-black ${score >= 80 ? 'text-emerald-600' : score >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                          {score}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-zinc-200 dark:bg-black/20 rounded-full overflow-hidden">
                        <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${score}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MAIN FULL-WIDTH OUTLINE LAYOUT */}
          <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-6 md:p-8 shadow-sm flex flex-col relative overflow-hidden">
        <div className="flex justify-between items-center mb-8 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <h3 className="text-xl font-black text-zinc-900 dark:text-white flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-[#5b21b6] dark:text-purple-400" /> Perfect Outline
          </h3>
          <div className="bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 text-center rounded-xl px-4 py-2 shadow-sm border border-purple-100 dark:border-purple-500/20">
            <p className="text-xs font-black uppercase tracking-wider leading-tight">Exam In</p>
            <p className="text-lg font-black leading-tight">{timeLeftStr.split(':')[0]}h</p>
          </div>
        </div>

        <div className="relative space-y-12">
          {journeyStages.map((stage, stageIndex) => {
            const isFirstStage = stageIndex === 0;
            const prevStage = journeyStages[stageIndex - 1];
            const isPrevStageCompleted = prevStage ? prevStage.items.every(i => i.status === 'completed' || i.status === 'done') : true;
            
            // Highlight the current active day
            const isActiveDay = !isPrevStageCompleted === false && !stage.items.every(i => i.status === 'completed' || i.status === 'done');
            
            return (
              <div key={stage.stageName} className={`relative transition-opacity duration-300 ${stage.items.every(i => i.status === 'completed' || i.status === 'done') ? 'opacity-60' : 'opacity-100'}`}>
                
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isActiveDay ? 'bg-[#5b21b6] text-white shadow-lg shadow-purple-500/30' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}>
                    <Calendar className="w-4 h-4" />
                  </div>
                  <h4 className="text-lg font-black uppercase tracking-wider text-zinc-900 dark:text-white">
                    {stage.stageName}
                  </h4>
                  {isActiveDay && <span className="ml-2 text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">What To Do Next</span>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pl-11">
                  {stage.items.map(item => {
                    const isCompleted = item.status === 'completed' || item.status === 'done';
                    
                    return (
                      <div 
                        key={item.id} 
                        onClick={() => handleTimelineItemClick(item)} 
                        className={`group bg-zinc-50 dark:bg-[#1a1133] rounded-xl p-5 border transition-all duration-300 cursor-pointer flex flex-col justify-between h-full ${isCompleted ? 'border-zinc-200 dark:border-zinc-800 opacity-60' : isActiveDay ? 'border-[#5b21b6]/30 shadow-sm hover:shadow-md hover:-translate-y-1' : 'border-zinc-100 dark:border-[#2c204d]/40 hover:border-purple-500/30 hover:shadow-sm'}`}
                      >
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] text-[#5b21b6] font-black uppercase tracking-widest bg-purple-100 dark:bg-purple-900/30 px-2 py-0.5 rounded-md">
                              {item.itemType}
                            </span>
                            {isCompleted && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                          </div>
                          <p className={`font-bold text-sm leading-relaxed ${isCompleted ? 'line-through text-zinc-400' : 'text-zinc-800 dark:text-zinc-200'}`}>
                            {item.title}
                          </p>
                        </div>
                        
                        <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-700 flex justify-between items-center">
                          <span className="text-xs font-semibold text-zinc-500 flex items-center gap-1.5">
                            <Timer className="w-3.5 h-3.5" /> {item.estimatedMinutes || 30} mins
                          </span>
                          <button className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors ${isCompleted ? 'bg-zinc-200 text-zinc-500 dark:bg-zinc-800' : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 group-hover:bg-[#5b21b6] group-hover:text-white group-hover:border-transparent'}`}>
                            {isCompleted ? 'Completed' : 'Start'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BOTTOM METRICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Streak */}
        <div className="group bg-[#242730] dark:bg-[#1a1133] rounded-2xl p-6 flex items-center justify-between shadow-sm border border-[#2c204d]/0 dark:border-[#2c204d] hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 hover:-translate-y-1 cursor-default">
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">Daily Study Streak</p>
            <p className="text-3xl font-black text-white">{workspace?.streak || 0} Days</p>
          </div>
          <Flame className="w-12 h-12 text-amber-500 opacity-90 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12 animate-pulse" />
        </div>

        {/* Card 2: Next Exam */}
        <div className="group bg-[#eef2ff] dark:bg-[#1a1e36] border border-indigo-100 dark:border-indigo-900/30 rounded-2xl p-6 flex items-center justify-between shadow-sm hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1 cursor-default">
          <div>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider mb-1">Next Exam In</p>
            <p className="text-3xl font-black text-zinc-900 dark:text-white font-mono tracking-tighter">{timeLeftStr}</p>
          </div>
          <Timer className="w-10 h-10 text-[#5b21b6] dark:text-purple-400 transition-transform duration-700 group-hover:rotate-180" />
        </div>

        {/* Card 3: Readiness */}
        <div className="group bg-[#4c1d95] dark:bg-[#3b1778] rounded-2xl p-6 flex items-center justify-between shadow-sm border border-purple-500/20 hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:-translate-y-1 cursor-default">
          <div>
            <p className="text-[10px] text-purple-200 font-bold uppercase tracking-wider mb-1">Readiness Score</p>
            <p className="text-3xl font-black text-white">{readinessScore}<span className="text-xl text-purple-300">/100</span></p>
          </div>
          <div className="relative w-[60px] h-[60px] shrink-0 flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
            <svg className="w-full h-full -rotate-90 drop-shadow-md" viewBox="0 0 36 36">
              <path className="text-purple-900/50" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path strokeDasharray={`${readinessScore}, 100`} strokeWidth="3" strokeLinecap="round" className="text-yellow-400" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <span className="absolute text-sm font-black text-white font-mono">{readinessScore}%</span>
          </div>
        </div>

      </div>

      </>
      )}
    </div>
  );
};

export default ExamPlanner;
