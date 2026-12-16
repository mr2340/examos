import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Clock, ArrowLeft } from 'lucide-react';

export default function Sidebar() {
  return (
    <aside className="w-64 bg-[#0d091a] border-r border-purple-900/20 p-4 flex flex-col gap-4 min-h-screen">
      <div className="flex items-center gap-2 px-3 py-2 font-bold text-white tracking-wider">
        <span className="text-purple-400 font-black text-xl">GHD</span> Learn
      </div>
      <nav className="flex flex-col gap-1 text-sm font-medium text-zinc-400">
        <NavLink to="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition">
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
        <NavLink to="/tutor" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition">
          <BookOpen size={18} /> AI Tutor
        </NavLink>
        <NavLink to="/academic/examos" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition">
          <Clock size={18} /> ExamOS
        </NavLink>
        <NavLink to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition mt-auto">
          <ArrowLeft size={18} /> Back to Home
        </NavLink>
      </nav>
    </aside>
  );
}

