import React from 'react';
import { useAuth } from '../../../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="h-16 border-b border-purple-900/20 bg-[#0d091a]/80 backdrop-blur-md px-6 flex items-center justify-between">
      <h1 className="text-lg font-semibold text-white">Student Portal</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-zinc-400">{user?.name || user?.email || 'Student'}</span>
        <button 
          onClick={logout} 
          className="text-xs px-3 py-1.5 rounded-md border border-zinc-700 text-zinc-300 hover:bg-zinc-800 transition cursor-pointer"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

