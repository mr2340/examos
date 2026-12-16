import React from 'react';
import { 
  Filter, 
  Plus, 
  Book, 
  AlertTriangle, 
  Timer, 
  TrendingUp, 
  Database,
  MonitorPlay,
  Sigma,
  Globe,
  Microscope,
  Layers,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { useOutletContext, useNavigate } from 'react-router-dom';

const IconMap = {
  Database,
  MonitorPlay,
  Sigma,
  Globe,
  Microscope,
  Book
};

const getIcon = (iconName, isCritical) => {
  const IconComponent = IconMap[iconName] || Book;
  return <IconComponent className={`w-6 h-6 ${isCritical ? 'text-red-600 dark:text-red-400' : 'text-purple-600 dark:text-purple-400'}`} />;
};

const ExamSubjects = () => {
  const { subjects, mutations } = useOutletContext();
  const navigate = useNavigate();
  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">My Subjects</h1>
          <p className="text-sm text-zinc-500 font-medium mt-1">Manage your curriculum and track readiness for upcoming exams.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors font-bold text-sm shadow-sm">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button 
            onClick={() => navigate('/academic/examos')}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#5b21b6] text-white hover:bg-[#4c1d95] transition-colors font-bold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Subject
          </button>
        </div>
      </div>

      {/* TOP STATS BANNER */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
        
        {/* Total Subjects */}
        <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-[#5b21b6] flex items-center justify-center shrink-0">
            <Book className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-0.5">Total Subjects</p>
            <p className="text-lg font-black text-zinc-900 dark:text-white">{subjects.list.length} Registered</p>
          </div>
        </div>

        {/* Critical Review */}
        <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500" />
          </div>
          <div>
            <p className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-0.5">Critical Review</p>
            <p className="text-lg font-black text-zinc-900 dark:text-white">{subjects.list.filter(s => s.status === 'critical').length} Subjects Weak</p>
          </div>
        </div>

        {/* Avg Study Time */}
        <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
            <Timer className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
          </div>
          <div>
            <p className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-0.5">Avg. Study Time</p>
            <p className="text-lg font-black text-zinc-900 dark:text-white">4.2 hrs/day</p>
          </div>
        </div>

        {/* Global Readiness */}
        <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-[#5b21b6] flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-0.5">Global Readiness</p>
            <p className="text-lg font-black text-zinc-900 dark:text-white">74% Target</p>
          </div>
        </div>

      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {subjects.list.map(subject => {
          const isCritical = subject.status === 'critical';
          return (
            <div key={subject.id} className={`bg-white dark:bg-[#150d2c] rounded-[1.5rem] border ${isCritical ? 'border-2 border-red-500/80' : 'border border-zinc-200 dark:border-[#2c204d]'} p-6 shadow-sm flex flex-col hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${isCritical ? 'relative' : ''}`}>
              <div className="flex justify-between items-start mb-6">
                <div className={`w-12 h-12 rounded-2xl ${isCritical ? 'bg-red-100 dark:bg-red-900/30' : 'bg-purple-100 dark:bg-purple-900/30'} flex items-center justify-center shrink-0`}>
                  {getIcon(subject.icon, isCritical)}
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1">COURSE CODE</p>
                  <p className="text-base font-black text-zinc-900 dark:text-white">{subject.code}</p>
                </div>
              </div>
              
              <h3 className="font-bold text-[15px] text-zinc-900 dark:text-white mb-4">{subject.title}</h3>
              
              <div className="mb-6">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Exam Readiness</span>
                  <span className={`text-sm font-black ${isCritical ? 'text-red-600 dark:text-red-500' : 'text-amber-500'}`}>{subject.progress}%</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div className={`h-full ${isCritical ? 'bg-red-600' : 'bg-amber-500'} rounded-full`} style={{ width: `${subject.progress}%` }}></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                  <Layers className="w-4 h-4 text-purple-500 mb-2" />
                  <p className="text-[10px] font-bold text-zinc-500 mb-0.5">Flashcards</p>
                  <p className="text-sm font-black text-zinc-900 dark:text-white">{subject.flashcards} Cards</p>
                </div>
                <div className={`${isCritical ? 'bg-red-50 dark:bg-red-950/20' : 'bg-slate-50 dark:bg-slate-900/50'} rounded-xl p-3 border ${isCritical ? 'border-red-100 dark:border-red-900/30' : 'border-slate-100 dark:border-slate-800'}`}>
                  <Calendar className={`w-4 h-4 ${isCritical ? 'text-red-500' : 'text-amber-500'} mb-2`} />
                  <p className={`text-[10px] font-bold ${isCritical ? 'text-red-500' : 'text-zinc-500'} mb-0.5`}>Deadline</p>
                  <p className={`text-sm font-black ${isCritical ? 'text-red-600 dark:text-red-500' : 'text-zinc-900 dark:text-white'}`}>{subject.deadline}</p>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                {isCritical ? (
                  <p className="text-[11px] font-bold text-red-600 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> {subject.lastStudied}</p>
                ) : (
                  <p className="text-[11px] text-zinc-400 italic">Last studied: {subject.lastStudied}</p>
                )}
                
                {isCritical ? (
                  <button onClick={() => mutations.boostSubject(subject.id)} className="px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-black transition-colors hover:bg-red-700 shadow-sm hover:scale-[1.02] active:scale-95">
                    Boost Now
                  </button>
                ) : (
                  <button 
                    onClick={() => navigate(`/academic/examos/${subject.id}`)}
                    className="flex items-center gap-1.5 text-xs font-black text-purple-600 hover:text-purple-700 transition-colors group"
                  >
                    Open Workspace <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* ADD NEW COURSE EMPTY STATE */}
        <div 
          onClick={() => navigate('/academic/examos')}
          className="bg-zinc-50 dark:bg-[#1a1133]/50 rounded-[1.5rem] border-2 border-dashed border-zinc-200 dark:border-zinc-700 p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-zinc-100 dark:hover:bg-[#1a1133] hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300 group"
        >
          <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-800 flex items-center justify-center mb-4 shadow-sm border border-zinc-100 dark:border-zinc-700 group-hover:scale-110 transition-transform duration-300">
            <Plus className="w-6 h-6 text-zinc-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors" />
          </div>
          <h3 className="font-black text-[15px] text-zinc-900 dark:text-white mb-2">Add New Course</h3>
          <p className="text-xs text-zinc-500 font-medium max-w-[200px]">Expand your workspace with new academic subjects.</p>
        </div>

      </div>
    </div>
  );
};

export default ExamSubjects;
