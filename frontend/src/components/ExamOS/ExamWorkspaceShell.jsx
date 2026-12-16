import React, { useEffect, useState } from 'react';
import { Outlet, useParams, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Sidebar from '../../pages/student/components/Sidebar';
import Header from '../../pages/student/components/Header';
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Target,
  RefreshCcw,
  BarChart2,
  Flame,
  Hourglass,
  GraduationCap,
  ArrowLeft
} from 'lucide-react';
import { useSocket } from '../../context/SocketContext';
import { useAlert } from '../../hooks/useAlert';
import useExamOS from '../../hooks/useExamOS';

const ExamWorkspaceShell = () => {
  const { workspaceId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, token } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { socket } = useSocket();
  const { showAlert } = useAlert();
  const isDarkMode = theme === 'dark';
  const setIsDarkMode = () => toggleTheme();

  const { data, loading, error, mutations } = useExamOS(workspaceId);
  const workspace = data.workspace;
  const materialStatuses = data.materialStatuses || [];
  const hasProcessingMaterials = materialStatuses.some(m => m.processingStatus === 'pending' || m.processingStatus === 'processing');
  
  const [pipelineState, setPipelineState] = useState(null);

  useEffect(() => {
    if (!socket) return;
    
    const handleProgress = (payload) => {
      setPipelineState(payload);
      if (payload.status === 'ready') {
        showAlert('AI Pipeline completed! Your study materials are ready.', 'success');
        if (mutations?.refresh) mutations.refresh();
        setTimeout(() => setPipelineState(null), 5000);
      } else if (payload.status === 'failed') {
        showAlert(payload.message || 'AI Pipeline failed. Please try uploading again.', 'error');
        if (mutations?.refresh) mutations.refresh();
        setTimeout(() => setPipelineState(null), 5000);
      }
    };
    
    socket.on('pipeline_progress', handleProgress);
    return () => socket.off('pipeline_progress', handleProgress);
  }, [socket, mutations, showAlert]);

  const handleActiveTabChange = (tab) => {
    // Navigate back to student dashboard showing the selected tab
    navigate(`/dashboard${tab === 'home' ? '' : '/' + tab}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-[#0b0716] text-zinc-800 dark:text-zinc-100">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-black uppercase tracking-wider opacity-85 animate-pulse">Loading GHD Exam Command Center...</p>
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-[#0b0716] text-rose-500 p-6 text-center">
        <div>
          <h2 className="text-2xl font-black tracking-tight mb-2">Workspace Not Found</h2>
          <p className="opacity-80">This exam workspace may have been removed or doesn't exist.</p>
        </div>
      </div>
    );
  }

  const daysLeft = workspace.examDate
    ? Math.max(0, Math.ceil((new Date(workspace.examDate) - new Date()) / (1000 * 60 * 60 * 24)))
    : 14;

  const navItems = [
    { name: 'Overview', path: '', icon: LayoutDashboard },
    { name: 'Planner', path: 'planner', icon: CalendarDays },
    { name: 'Subjects', path: 'subjects', icon: BookOpen },
    { name: 'Practice', path: 'practice', icon: Target },
    { name: 'Revision', path: 'revision', icon: RefreshCcw },
    { name: 'Analytics', path: 'analytics', icon: BarChart2 }
  ];

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-[#0b0716] text-zinc-800 dark:text-zinc-100 transition-colors duration-300">

      {/* 1. ORIGINAL GHD SIDEBAR ON THE FAR LEFT (Desktop Only) */}
      <Sidebar
        activeTab="exam-coach"
        setActiveTab={handleActiveTabChange}
        setSelectedCourse={() => { }}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        studentData={user}
        currentLevel={user?.level || 1}
        logout={logout}
      />

      {/* 2. EXAMOS CONTENT CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* GLOBAL GHD HEADER */}
        <Header
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          activeTab="exam-coach"
          studentData={user || { name: 'Student' }}
          currentLevel={user?.level || 1}
          logout={logout}
        />

        {/* PIPELINE PROGRESS BANNER */}
        {pipelineState && pipelineState.status !== 'ready' && pipelineState.status !== 'failed' && (
          <div className="bg-purple-600 text-white px-4 py-2.5 flex justify-between items-center z-50 animate-pulse border-b border-purple-700 shadow-md">
            <div className="flex items-center gap-3 font-semibold text-sm">
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin shrink-0" />
              <span>{pipelineState.message || 'AI is processing your materials...'}</span>
            </div>
          </div>
        )}

        {/* 3. MAIN WORKSPACE CONTENT */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* HEADER STRIP */}
          <div className="bg-white dark:bg-[#150d2c] border-b border-zinc-200 dark:border-[#2c204d] p-4 md:px-8 md:py-5 flex flex-wrap items-center justify-between gap-4 z-0">
            <div>
              <button 
                onClick={() => handleActiveTabChange('exam-coach')}
                className="flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-wider text-zinc-500 hover:text-[#5b21b6] dark:text-zinc-400 dark:hover:text-purple-400 transition-colors mb-3"
              >
                <ArrowLeft size={12} />
                <span>Back to My Subjects</span>
              </button>
              
              <div className="flex items-center space-x-2.5">
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
                  {workspace.courseCode ? `${workspace.courseCode}: ` : ''}{workspace.courseTitle || workspace.title}
                </h1>
                <span className="px-2.5 py-0.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[9px] rounded-full font-black uppercase tracking-wider border border-purple-550/10 dark:border-purple-500/20">
                  {workspace.targetGrade ? `Target: ${workspace.targetGrade}` : 'Target: A'}
                </span>
              </div>
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-1 hidden sm:block">
                AI-powered exam preparation, revision planner, and cognitive insights.
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-3 sm:gap-4 ml-auto md:ml-0">
              <div className="bg-zinc-100/50 dark:bg-[#1a1133] px-3.5 py-2 rounded-xl border border-zinc-200/60 dark:border-[#2c204d] flex items-center space-x-2.5">
                <Hourglass className="w-4 h-4 text-amber-505 text-amber-500" />
                <div>
                  <p className="text-[9px] text-zinc-400 dark:text-zinc-500 font-bold uppercase leading-none">Exam In</p>
                  <p className="text-xs font-black text-zinc-700 dark:text-zinc-200 mt-0.5">{daysLeft} Days</p>
                </div>
              </div>

              <div className="bg-zinc-100/50 dark:bg-[#1a1133] px-3.5 py-2 rounded-xl border border-zinc-200/60 dark:border-[#2c204d] flex items-center space-x-2.5">
                <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
                <div>
                  <p className="text-[9px] text-zinc-400 dark:text-zinc-500 font-bold uppercase leading-none">Streak</p>
                  <p className="text-xs font-black text-zinc-700 dark:text-zinc-200 mt-0.5">5 Days</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className="relative w-11 h-11 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-zinc-200 dark:text-zinc-800"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#5b21b6] dark:text-purple-400 transition-all duration-550 ease-out"
                      strokeDasharray={`${workspace.readinessScore}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute text-xs font-black text-zinc-800 dark:text-zinc-200 font-mono">
                    {workspace.readinessScore}%
                  </div>
                </div>
                <div className="hidden lg:block leading-none">
                  <p className="text-[9px] text-zinc-400 dark:text-zinc-500 font-bold uppercase">Readiness</p>
                  <p className="text-xs font-black text-zinc-600 dark:text-zinc-300 mt-0.5">
                    {workspace.readinessScore >= 80 ? 'Excellent' : workspace.readinessScore >= 60 ? 'Healthy' : 'At Risk'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* HORIZONTAL WORKSPACE SUB-NAVIGATION (TABS) */}
          {!hasProcessingMaterials && (
            <nav className="bg-white dark:bg-[#150d2c] border-b border-zinc-200 dark:border-[#2c204d] px-4 md:px-8 py-3 flex items-center space-x-2 overflow-x-auto scrollbar-none shrink-0 z-10">
              {navItems.map(item => {
                const Icon = item.icon;
                const isSubActive = item.path === ''
                  ? location.pathname === `/academic/examos/${workspaceId}` || location.pathname === `/academic/examos/${workspaceId}/`
                  : location.pathname.includes(`/academic/examos/${workspaceId}/${item.path}`);

                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.path === ''}
                    className={() =>
                      `flex items-center space-x-2 px-4 py-2.5 rounded-xl transition-all duration-150 font-bold text-xs uppercase tracking-wider group shrink-0 ${isSubActive
                        ? 'bg-[#5b21b6] text-white shadow-md'
                        : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100/50 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-purple-900/10'
                      }`
                    }
                  >
                    <Icon className={`w-4 h-4 transition-transform duration-150 group-hover:scale-105 ${isSubActive ? 'text-white' : 'text-zinc-450'}`} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          )}

          {/* MAIN OUTLET FOR WORKSPACE CONTROLS */}
          <main className="flex-1 overflow-y-auto bg-zinc-50 dark:bg-[#0b0716] flex flex-col">
            {hasProcessingMaterials ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 bg-zinc-50 dark:bg-[#0b0716]">
                <div className="bg-gradient-to-br from-[#1a1133] to-[#030303] border border-zinc-800/50 rounded-3xl p-8 max-w-2xl w-full mx-auto text-center space-y-6 shadow-xl">
                  <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
                    <Flame className="w-6 h-6 text-purple-400 animate-pulse" />
                  </div>
          
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-white uppercase tracking-wider">
                      AI is Processing Materials
                    </h3>
                    <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
                      We are extracting topics, chapters, and key concepts from your uploaded files. This can take up to 2 minutes. You can safely close the app and we will notify you when it's done. If an error occurs, you can retry again.
                    </p>
                  </div>
          
                  <div className="bg-[#0a0a0a] border border-zinc-800/50 rounded-2xl p-4 text-left space-y-3 max-w-md mx-auto">
                    <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Uploaded Materials</p>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                      {materialStatuses.map(mat => (
                        <div key={mat.id} className="flex justify-between items-center text-xs font-semibold bg-zinc-900/50 p-2 rounded-lg">
                          <span className="text-zinc-300 truncate max-w-[200px]">{mat.title}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                            mat.processingStatus === 'ready' 
                              ? 'bg-emerald-500/10 text-emerald-400' 
                              : mat.processingStatus === 'failed'
                              ? 'bg-rose-500/10 text-rose-400'
                              : 'bg-amber-500/10 text-amber-400 animate-pulse'
                          }`}>
                            {mat.processingStatus === 'ready' ? 'Ready' : mat.processingStatus === 'failed' ? 'Failed' : 'Processing...'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
          
                  <p className="text-[10px] font-black text-purple-450 uppercase tracking-widest animate-pulse">
                    {pipelineState?.message || 'Analyzing documents and generating curriculum...'}
                  </p>
                </div>
              </div>
            ) : (
              <Outlet context={{ ...data, mutations, token }} />
            )}
          </main>
        </div>

      </div>
    </div>
  );
};

export default ExamWorkspaceShell;
