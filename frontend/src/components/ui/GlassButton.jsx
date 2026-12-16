import React from 'react';
import { motion } from 'framer-motion';

const GlassButton = ({ children, onClick, variant = 'primary', className = '', type = 'button', icon: Icon }) => {
  const baseStyles = "relative inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 overflow-hidden";
  
  const variants = {
    primary: "text-white bg-indigo-600/80 hover:bg-indigo-500 border border-indigo-400/30 shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)]",
    secondary: "text-slate-800 dark:text-slate-200 bg-slate-900/5 dark:bg-white/5 hover:bg-slate-900/10 dark:bg-white/10 border border-slate-900/10 dark:border-white/10 hover:border-slate-900/20 dark:border-white/20 backdrop-blur-md",
    danger: "text-white bg-red-500/80 hover:bg-red-400 border border-red-400/30 shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_25px_rgba(239,68,68,0.5)]",
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {/* Shimmer Effect */}
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shimmer" />
      
      {Icon && <Icon size={18} />}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};

export default GlassButton;
