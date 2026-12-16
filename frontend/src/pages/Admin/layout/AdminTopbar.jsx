import React from 'react';
import { Menu, Bell, Search, UserCircle, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';

const AdminTopbar = ({ toggleSidebar, isSidebarOpen }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-20 flex-shrink-0 flex items-center justify-between px-6 bg-slate-900/5 dark:bg-white/5 backdrop-blur-md border-b border-slate-900/10 dark:border-white/10 z-30">
      <div className="flex items-center gap-4">
        {!isSidebarOpen && (
          <button 
            onClick={toggleSidebar}
            className="p-2 rounded-lg bg-slate-900/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:text-white hover:bg-slate-900/10 dark:bg-white/10 transition-colors border border-slate-900/10 dark:border-white/10"
          >
            <Menu size={20} />
          </button>
        )}
        
        <div className="hidden md:flex items-center relative">
          <Search size={18} className="absolute left-3 text-slate-400 dark:text-slate-500 dark:text-slate-400" />
          <input 
            type="text" 
            placeholder="Search resources..." 
            className="pl-10 pr-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 w-64 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme}
          className="relative p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button className="relative p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        
        <div className="flex items-center gap-3 pl-4 border-l border-slate-900/10 dark:border-white/10">
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{user?.name || 'Admin User'}</span>
            <span className="text-xs text-indigo-400 uppercase tracking-wider">{user?.role || 'Administrator'}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 p-[2px]">
            <div className="w-full h-full bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <UserCircle size={24} className="text-slate-700 dark:text-slate-300" />
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;
