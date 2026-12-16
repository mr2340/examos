import React from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  BookOpen, 
  FolderKanban, 
  Users, 
  Target, 
  Bot, 
  Settings, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useAlert } from '../../../hooks/useAlert';

const menuItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'Curriculum', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'leads', label: 'Leads', icon: Target },
  { id: 'ai-tutor', label: 'AI Tutor', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const AdminSidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  const { logout } = useAuth();
  const { showConfirm } = useAlert();

  const handleLogout = () => {
    showConfirm('Ready to leave?', 'Are you sure you want to log out of your admin session?', logout, 'warning', 'Yes, Log Out', 'Cancel');
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isOpen ? 280 : 0, opacity: isOpen ? 1 : 0 }}
        className={`fixed md:relative flex flex-col h-full bg-slate-900/5 dark:bg-white/5 backdrop-blur-xl border-r border-slate-900/10 dark:border-white/10 z-50 overflow-hidden ${isOpen ? 'w-[280px]' : 'w-0'}`}
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-900/10 dark:border-white/10 w-[280px]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-slate-900 dark:text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]">
              G
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">GHD Admin</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-400 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 w-[280px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 px-2">Main Menu</div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 768) setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-slate-900/10 dark:bg-white/10 text-slate-900 dark:text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-slate-900/10 dark:border-white/10' 
                    : 'text-slate-400 dark:text-slate-500 dark:text-slate-400 hover:bg-slate-900/5 dark:bg-white/5 hover:text-slate-800 dark:text-slate-200 border border-transparent'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-indigo-400' : 'text-slate-400 dark:text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:text-slate-300'} />
                <span className="font-medium">{item.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeTab" 
                    className="absolute left-0 w-1 h-8 bg-indigo-500 rounded-r-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-900/10 dark:border-white/10 w-[280px]">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default AdminSidebar;
