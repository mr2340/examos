import React from 'react';
import * as Icons from 'lucide-react';

export default function CourseOverview({ course, onBack, onStart, isDarkMode }) {
  if (!course) return null;

  const duration = course.duration || 'Flexible';
  const difficulty = course.difficultyLevel || course.level || 'All Levels';
  const title = course.title || 'Untitled Course';
  const subtitle = course.subtitle || course.description || 'Learn the essentials.';
  
  const modules = course.modules || course.fullContent?.modules || [
    { title: 'Introduction & Setup', duration: '2h', lessons: [1, 2, 3] },
    { title: 'Core Concepts', duration: '5h', lessons: [1, 2, 3, 4] },
    { title: 'Advanced Techniques', duration: '8h', lessons: [1, 2, 3, 4, 5] },
    { title: 'Final Project', duration: '10h', lessons: [1, 2] }
  ];

  const totalLessons = modules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);

  const learningOutcomes = course.learningOutcomes || [
    'Understand the fundamental principles and architecture.',
    'Build and deploy real-world applications from scratch.',
    'Master best practices and industry standards.',
    'Troubleshoot and debug complex issues confidently.'
  ];

  const baseCardClass = `rounded-2xl border ${isDarkMode ? 'bg-[#150d2c] border-[#2c204d]' : 'bg-white border-zinc-200/80 shadow-sm'} p-5 flex flex-col`;
  const titleClass = `text-xs font-black uppercase tracking-wider mb-4 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`;
  const btnClassPrimary = `w-full px-5 py-3 sm:py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-colors shadow-sm flex items-center justify-center text-center`;

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-5 animate-fade-in pb-8">
      
      {/* 5.1 Course Header (Span 12) */}
      <div className={`col-span-1 md:col-span-12 rounded-2xl p-6 md:p-8 relative overflow-hidden border shadow-sm ${isDarkMode ? 'bg-[#1a1133] border-[#2c204d]' : 'bg-purple-50 border-purple-100'}`}>
        <button 
          onClick={onBack}
          className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest mb-6 transition-colors ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'}`}
        >
          <Icons.ChevronLeft size={14} /> Back to Library
        </button>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-black tracking-tight mb-2">{title}</h1>
            <p className={`text-xs md:text-sm max-w-xl font-medium mb-6 ${isDarkMode ? 'text-purple-200' : 'text-purple-800'}`}>
              {subtitle}
            </p>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'bg-[#150d2c]/50 border-white/10 text-purple-300' : 'bg-white/60 border-white/50 text-purple-700'}`}>
                <Icons.Layers size={12} /> {difficulty}
              </div>
              <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'bg-[#150d2c]/50 border-white/10 text-blue-300' : 'bg-white/60 border-white/50 text-blue-700'}`}>
                <Icons.Clock size={12} /> {duration}
              </div>
              <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'bg-[#150d2c]/50 border-white/10 text-emerald-300' : 'bg-white/60 border-white/50 text-emerald-700'}`}>
                <Icons.BookOpen size={12} /> {modules.length} Modules ({totalLessons} Lessons)
              </div>
            </div>
          </div>
          
          <div className={`shrink-0 w-full md:w-72 p-5 rounded-xl border ${isDarkMode ? 'bg-[#150d2c]/50 border-white/10' : 'bg-white/60 border-white/50 backdrop-blur-sm'}`}>
            <p className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Course Status</p>
            <p className="text-lg font-black text-purple-600 dark:text-purple-400 mb-4">Not Started</p>
            <button onClick={() => onStart(course)} className={btnClassPrimary}>
              Start Learning
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Column (Span 8) */}
      <div className="col-span-1 md:col-span-8 flex flex-col gap-5">
        
        {/* 5.2 What You'll Learn */}
        <div className={baseCardClass}>
          <h2 className={titleClass}>What You'll Learn</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {learningOutcomes.map((outcome, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <Icons.CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className={`text-[10px] font-bold leading-relaxed ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  {outcome}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 5.4 Syllabus */}
        <div className={baseCardClass}>
          <h2 className={titleClass}>Module Roadmap</h2>
          <div className="flex flex-col gap-3">
            {modules.map((mod, idx) => (
              <div key={idx} className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isDarkMode ? 'bg-[#100922] border-[#251b3f]' : 'bg-zinc-50 border-zinc-100'}`}>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black text-purple-500 uppercase">Module {idx + 1}</span>
                    <h3 className={`text-xs font-bold ${isDarkMode ? 'text-zinc-100' : 'text-zinc-800'}`}>{mod.title}</h3>
                  </div>
                  <p className={`text-[10px] ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Master the foundational concepts required to succeed.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-[10px] font-bold flex items-center gap-1 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    <Icons.Clock size={12} /> {mod.duration || '2h'}
                  </span>
                  <span className={`px-2 py-1 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[9px] font-bold uppercase tracking-wider`}>
                    {mod.lessons?.length || 0} Lessons
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Side Panel Column (Span 4) */}
      <div className="col-span-1 md:col-span-4 flex flex-col gap-5">
        
        {/* 5.5 AI Support Panel */}
        <div className={`${baseCardClass} !border-purple-200 dark:!border-[#2c204d] ${isDarkMode ? 'bg-gradient-to-b from-[#1a1133] to-[#150d2c]' : 'bg-gradient-to-b from-purple-50/50 to-white'}`}>
          <h2 className={titleClass.replace('text-zinc-400', 'text-purple-500').replace('text-zinc-500', 'text-purple-600')}>AI Support Panel</h2>
          <p className={`text-[10px] mb-4 ${isDarkMode ? 'text-purple-300/70' : 'text-purple-700/70'}`}>
            Your personal AI tutor is available 24/7 for this course.
          </p>
          <div className="flex flex-col gap-2">
            {[
              { label: 'Ask AI about course', icon: Icons.MessageSquare },
              { label: 'Generate study plan', icon: Icons.Zap },
              { label: 'Explain prerequisites', icon: Icons.BookOpen },
              { label: 'Summarize roadmap', icon: Icons.Layers }
            ].map((tool, i) => (
              <button key={i} className={`flex items-center gap-2 p-2.5 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all hover:-translate-y-0.5 ${isDarkMode ? 'bg-[#100922] border-[#251b3f] hover:border-purple-500/30 text-zinc-300' : 'bg-white border-zinc-200 hover:border-purple-300 text-zinc-700'}`}>
                <tool.icon className="w-3.5 h-3.5 text-purple-500" />
                {tool.label}
              </button>
            ))}
          </div>
        </div>

        {/* 5.6 Resources */}
        <div className={baseCardClass}>
          <h2 className={titleClass}>Course Info & Resources</h2>
          <div className="space-y-4 flex-1">
            <div>
              <h4 className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Target Audience</h4>
              <p className={`text-[10px] ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Beginners and intermediate learners looking to upskill.</p>
            </div>
            <div>
              <h4 className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Prerequisites</h4>
              <p className={`text-[10px] ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>No prior experience required, just a willingness to learn.</p>
            </div>
          </div>
          <button className={`mt-4 w-full flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all ${isDarkMode ? 'bg-[#100922] border-[#251b3f] text-zinc-300 hover:bg-[#1a1133]' : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'}`}>
            <Icons.Download size={14} /> Download Syllabus
          </button>
        </div>
      </div>
    </div>
  );
}
