import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crosshair, ShieldAlert, CheckCircle2, Zap, BrainCircuit, Activity } from 'lucide-react';

export default function MissionControlDashboard({ missions = [], lecturerPersona = 'SUPPORTIVE' }) {
  const [activeMissionIdx, setActiveMissionIdx] = useState(0);
  const currentMission = missions[activeMissionIdx] || {};

  const getPersonaTone = () => {
    switch(lecturerPersona) {
      case 'STRICT_PROFESSOR':
        return {
          icon: '👹',
          label: 'Strict Professor',
          prompt: '"If you cannot reproduce the core matrix calculation framework under 4 minutes, you will fail Section B entirely. Click below and master the flash drills immediately."',
          color: 'text-red-400',
          bg: 'bg-red-950/40',
          border: 'border-red-900/40'
        };
      case 'THE_SENIOR':
        return {
          icon: '⚡',
          label: 'Senior Alumnus',
          prompt: '"Relax, this looks complex but it is a recurring trick pattern. Focus purely on structural steps 2 and 4. Let\\'s clear the drill questions together."',
          color: 'text-blue-400',
          bg: 'bg-blue-950/40',
          border: 'border-blue-900/40'
        };
      default:
        return {
          icon: '🛡️',
          label: 'Supportive Coach',
          prompt: '"You are making great progress! Let\\'s lock in this next concept to secure those extra points."',
          color: 'text-purple-400',
          bg: 'bg-purple-950/40',
          border: 'border-purple-900/40'
        };
    }
  };

  const tone = getPersonaTone();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, staggerChildren: 0.1 } }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 15 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
  };

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 font-sans antialiased selection:bg-purple-500/30 selection:text-purple-200">
      {/* Top Status Header */}
      <header className="border-b border-slate-900 bg-[#0c101f]/80 backdrop-blur-xl sticky top-0 z-50 px-6 py-4 flex items-center justify-between shadow-2xl shadow-black">
        <div className="flex items-center gap-3">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }} 
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.8)]"
          />
          <span className="text-sm font-mono tracking-wider uppercase text-slate-400 flex items-center gap-2">
            <Activity size={16} className="text-purple-500" />
            Tactical Exam System <span className="text-purple-500/50">v1.0</span>
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Current Tone Mode</span>
            <motion.span 
              whileHover={{ scale: 1.05 }}
              className={`text-xs font-semibold tracking-wide px-3 py-1.5 rounded-md border ${tone.color} ${tone.bg} ${tone.border} flex items-center gap-2`}
            >
              {tone.icon} {tone.label}
            </motion.span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
        {/* Left Hand Mission Steps Track */}
        <motion.section 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-4 space-y-4"
        >
          <div className="flex items-center gap-2 px-1 mb-6">
            <Crosshair size={16} className="text-slate-500" />
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-500">Your Linear Timeline</h2>
          </div>
          <div className="space-y-3 max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar">
            {missions.length === 0 ? (
              <div className="text-slate-500 text-sm font-mono p-4 border border-slate-800 border-dashed rounded-xl">No missions loaded. Initialize Battle Plan.</div>
            ) : null}
            {missions.map((mission, idx) => {
              const isActive = activeMissionIdx === idx;
              const isCritical = mission.pattern?.priorityLevel === 'CRITICAL';
              return (
                <motion.button
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  key={mission.id || idx}
                  onClick={() => setActiveMissionIdx(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-300 flex items-start gap-4 ${
                    isActive
                      ? 'bg-gradient-to-br from-[#12182d] to-[#0c101f] border-purple-500/50 shadow-xl shadow-purple-950/20'
                      : 'bg-[#0c101f]/40 border-slate-900/60 hover:border-slate-800'
                  }`}
                >
                  <div className={`mt-0.5 font-mono text-xs w-7 h-7 rounded-lg flex items-center justify-center border font-semibold shadow-inner ${
                    isActive ? 'bg-purple-600 border-purple-400 text-white shadow-purple-900' : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}>
                    {mission.isCompleted ? <CheckCircle2 size={14} className="text-emerald-400" /> : idx + 1}
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h3 className={`text-sm font-medium transition-colors ${isActive ? 'text-white' : 'text-slate-400'}`}>
                      {mission.title}
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500">
                      <span className="flex items-center gap-1">⏱️ {mission.allocatedHours || 2}h</span>
                      <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                      <span className={`flex items-center gap-1 ${isCritical ? 'text-red-400' : 'text-purple-400'}`}>
                        {isCritical && <ShieldAlert size={10} />}
                        {mission.pattern?.priorityLevel || 'HIGH'} TARGET
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.section>

        {/* Right Hand Interactive Command Area */}
        <section className="lg:col-span-8 relative">
          <AnimatePresence mode="wait">
            {currentMission.title && (
              <motion.div 
                key={activeMissionIdx}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="bg-gradient-to-b from-[#0f1423] to-[#080c16] border border-slate-800/80 rounded-2xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-sm"
              >
                {/* Glowing top edge */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
                
                {/* Background ambient glow */}
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[100px] rounded-full pointer-events-none"></div>

                {/* Mission Metadata */}
                <div className="flex justify-between items-start gap-4 mb-8 relative z-10">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-purple-400 uppercase tracking-widest bg-purple-950/40 px-2.5 py-1 rounded border border-purple-900/50 shadow-inner">
                      <BrainCircuit size={12} />
                      Active Objective
                    </span>
                    <h1 className="text-2xl font-bold tracking-tight text-white mt-4">{currentMission.title}</h1>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-center min-w-[90px] shadow-inner shadow-black/50">
                    <span className="block text-[9px] font-mono text-slate-500 uppercase mb-1">Weight</span>
                    <span className="text-base font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">
                      {Math.round((currentMission.pattern?.frequencyWeight || 0.8) * 100)}% Prob.
                    </span>
                  </div>
                </div>

                {/* AI Breakdown Card */}
                <div className="space-y-6 relative z-10">
                  <div className="bg-slate-950/50 rounded-xl p-6 border border-slate-800/60 shadow-inner">
                    <h4 className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Zap size={14} className="text-amber-400" />
                      Lecturer Insight Summary
                    </h4>
                    <p className="text-sm text-slate-300 leading-relaxed">{currentMission.summaryBrief || "Loading strategic insights..."}</p>
                  </div>

                  {/* Persona Injected Motivational Prompt */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`rounded-xl p-5 border flex gap-4 items-start shadow-lg backdrop-blur-md ${tone.bg} ${tone.border}`}
                  >
                    <span className="text-2xl mt-0.5 filter drop-shadow-md">{tone.icon}</span>
                    <div className="space-y-1.5">
                      <span className={`block text-[10px] font-mono uppercase tracking-wider ${tone.color}`}>Tactical Instruction</span>
                      <p className={`text-sm italic leading-relaxed ${tone.color.replace('400', '200')} opacity-90`}>
                        {tone.prompt}
                      </p>
                    </div>
                  </motion.div>
                </div>

                {/* Action Triggers */}
                <div className="mt-10 pt-6 border-t border-slate-800/60 flex items-center justify-between relative z-10">
                  <span className="text-xs font-mono text-slate-500 flex items-center gap-2">
                    <CheckCircle2 size={14} /> Contains {currentMission.questions?.length || 5} tactical drills
                  </span>
                  <motion.button 
                    whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(168,85,247,0.4)" }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium text-sm px-8 py-3.5 rounded-xl shadow-lg transition-all"
                  >
                    Launch Active Flash-Drill
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {!currentMission.title && (
             <div className="h-full w-full border border-slate-800/50 rounded-2xl flex items-center justify-center bg-[#0c101f]/20">
               <span className="text-slate-600 font-mono text-sm">Select a mission to begin combat.</span>
             </div>
          )}
        </section>
      </main>
    </div>
  );
}
