import React, { createContext, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export const DialogContext = createContext(null);

const iconMap = {
  success: <CheckCircle2 className="w-10 h-10 text-emerald-500" />,
  error: <XCircle className="w-10 h-10 text-red-500" />,
  warning: <AlertTriangle className="w-10 h-10 text-amber-500" />,
  info: <Info className="w-10 h-10 text-blue-500" />,
  confirm: <AlertTriangle className="w-10 h-10 text-indigo-500" />
};

const bgMap = {
  success: 'bg-emerald-500/10 border-emerald-500/20',
  error: 'bg-red-500/10 border-red-500/20',
  warning: 'bg-amber-500/10 border-amber-500/20',
  info: 'bg-blue-500/10 border-blue-500/20',
  confirm: 'bg-indigo-500/10 border-indigo-500/20'
};

const btnMap = {
  success: 'bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500',
  error: 'bg-red-500 hover:bg-red-600 focus:ring-red-500',
  warning: 'bg-amber-500 hover:bg-amber-600 focus:ring-amber-500',
  info: 'bg-blue-500 hover:bg-blue-600 focus:ring-blue-500',
  confirm: 'bg-indigo-500 hover:bg-indigo-600 focus:ring-indigo-500'
};

export const DialogProvider = ({ children }) => {
  const [dialog, setDialog] = useState(null);

  const closeDialog = useCallback(() => {
    setDialog(null);
  }, []);

  const showAlert = useCallback((title, message, type = 'info', duration = null) => {
    // Default to 3000ms for success alerts if no duration is provided
    const autoClose = duration !== null ? duration : (type === 'success' ? 3000 : null);
    setDialog({ type, title, message, mode: 'alert', duration: autoClose });
  }, []);

  useEffect(() => {
    let timer;
    if (dialog && dialog.mode === 'alert' && dialog.duration) {
      timer = setTimeout(() => {
        closeDialog();
      }, dialog.duration);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [dialog, closeDialog]);

  const showConfirm = useCallback((title, message, onConfirm, type = 'confirm', confirmText = 'Confirm', cancelText = 'Cancel') => {
    setDialog({
      type,
      title,
      message,
      mode: 'confirm',
      onConfirm: () => {
        onConfirm();
        closeDialog();
      },
      confirmText,
      cancelText
    });
  }, [closeDialog]);

  return (
    <DialogContext.Provider value={{ showAlert, showConfirm, closeDialog }}>
      {children}
      
      <AnimatePresence>
        {dialog && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDialog}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              {/* Close Button */}
              <button 
                onClick={closeDialog}
                className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-6 pt-8 flex flex-col items-center text-center">
                {/* Icon Container */}
                <div className={`p-4 rounded-full border mb-4 ${bgMap[dialog.type]}`}>
                  {iconMap[dialog.type]}
                </div>
                
                {/* Text Content */}
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {dialog.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
                  {dialog.message}
                </p>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
                  {dialog.mode === 'confirm' && (
                    <button
                      onClick={closeDialog}
                      className="flex-1 px-4 py-2.5 rounded-xl font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300"
                    >
                      {dialog.cancelText}
                    </button>
                  )}
                  <button
                    onClick={dialog.mode === 'confirm' ? dialog.onConfirm : closeDialog}
                    className={`flex-1 px-4 py-2.5 rounded-xl font-medium text-white transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${btnMap[dialog.type]}`}
                  >
                    {dialog.mode === 'confirm' ? dialog.confirmText : 'OK'}
                  </button>
                </div>
              </div>

              {/* Progress bar for auto-closing alerts */}
              {dialog.duration && (
                <motion.div 
                  initial={{ width: '100%' }}
                  animate={{ width: 0 }}
                  transition={{ duration: dialog.duration / 1000, ease: 'linear' }}
                  className={`h-1 absolute bottom-0 left-0 ${btnMap[dialog.type].split(' ')[0]}`}
                />
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DialogContext.Provider>
  );
};
