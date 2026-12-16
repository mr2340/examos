import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock, ArrowRight, Eye, EyeOff, ArrowLeft, Code2 } from 'lucide-react';

const GithubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
  </svg>
);

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
  </svg>
);

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState('login'); // 'login' | 'forgot_password'
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  
  const { login } = useAuth();
  const { showAlert } = useAlert();
  const { theme } = useTheme();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const error = params.get('error');

    if (error) {
      alert('OAuth login failed.');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (token) {
      fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          const userObj = data.data ? data.data.user : data.user;
          login(userObj, token);
          window.history.replaceState({}, document.title, window.location.pathname);
          const role = userObj?.role?.toLowerCase();
          if (role === 'admin') window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'admin' }));
          else if (role === 'coach' || role === 'instructor') window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'instructor' }));
          else window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'dashboard' }));
        }
      });
    }
  }, [login]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        const userObj = data.data ? data.data.user : data.user;
        const authToken = data.token;
        login(userObj, authToken);
        
        const role = userObj?.role?.toLowerCase();
        if (role === 'admin') {
          window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'admin' }));
        } else if (role === 'coach' || role === 'instructor') {
          window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'instructor' }));
        } else {
          window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'dashboard' }));
        }
      } else {
        showAlert('Login Failed', data.message || 'Invalid credentials', 'error');
      }
    } catch (err) {
      showAlert('Connection Error', 'Connection to server failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setResetMessage('');
    try {
        const res = await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: resetEmail })
        });
        const data = await res.json();
        if (res.ok) {
            setResetMessage('Reset link sent! Please check your inbox.');
        } else {
            setResetMessage(data.message || 'Failed to send reset link');
        }
    } catch (err) {
        setResetMessage('Connection to server failed');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-[#030303] flex flex-col font-sans relative overflow-hidden">
      
      <div className="w-full px-6 md:px-12 py-8 flex items-center justify-between absolute top-0 left-0 right-0 z-20">
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'home' }))}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          {theme === 'dark' ? (
            <Code2 size={40} className="text-white" />
          ) : (
            <img src="/ligth-mode-icon.png" alt="GHD Logo" className="h-10 w-auto object-contain" />
          )}
          <span className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">GHD<span className="text-purple-600">codes</span></span>
        </button>
        
        <div className="flex items-center gap-4 relative">

          
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'signup' }))}
            className="px-6 py-2.5 bg-transparent border border-purple-600 text-purple-600 dark:text-purple-400 font-bold rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors z-10 bg-white dark:bg-black text-sm"
          >
            Register Here
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 pt-32 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[500px] bg-white dark:bg-[#0a0a0a] rounded-3xl shadow-sm border border-zinc-100 dark:border-zinc-800 overflow-hidden"
        >
          <div className="p-8 md:p-12">
            <AnimatePresence mode="wait">
              {viewMode === 'login' ? (
                <motion.div 
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-10">
                    <h1 className="text-4xl font-bold text-zinc-900 dark:text-white tracking-tight">Login to GHDcodes</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 text-base mt-3 font-medium">Hey, welcome back! 👋</p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-2">Email Address</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-400">
                          <Mail size={18} />
                        </div>
                        <input 
                          type="email" 
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500 transition-colors font-medium text-sm"
                          placeholder="name@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-2">Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-400">
                          <Lock size={18} />
                        </div>
                        <input 
                          type={showPassword ? "text" : "password"} 
                          required
                          value={formData.password}
                          onChange={(e) => setFormData({...formData, password: e.target.value})}
                          className="w-full pl-11 pr-11 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500 transition-colors font-medium text-sm"
                          placeholder="••••••••"
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" className="w-4 h-4 rounded border-zinc-300 text-purple-600 focus:ring-purple-500 cursor-pointer" />
                        <span className="text-sm font-medium text-zinc-500 group-hover:text-zinc-700 dark:text-zinc-400 dark:group-hover:text-zinc-300 transition-colors">Remember Me</span>
                      </label>
                      <button 
                        type="button" 
                        onClick={() => setViewMode('forgot_password')}
                        className="text-sm font-bold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors"
                      >
                        Forgot Password
                      </button>
                    </div>

                    <button 
                      type="submit" 
                      disabled={isLoading}
                      className="w-full py-4 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold flex items-center justify-center transition-colors disabled:opacity-70 mt-6 text-base"
                    >
                      {isLoading ? 'Authenticating...' : 'Login'}
                    </button>
                  </form>

                  <div className="mt-8 relative flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-100 dark:border-zinc-800" /></div>
                    <span className="relative bg-white dark:bg-[#0a0a0a] px-4 text-xs font-bold text-zinc-300 dark:text-zinc-600 uppercase tracking-widest">OR</span>
                  </div>

                  <div className="mt-8 grid grid-cols-2 gap-4">
                    <button 
                      type="button" 
                      onClick={() => window.location.href = 'http://localhost:5000/api/auth/github/login'}
                      className="flex items-center justify-center gap-2 py-3 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 font-bold transition-colors text-sm"
                    >
                      <GithubIcon /> GitHub
                    </button>
                    <button 
                      type="button" 
                      onClick={() => window.location.href = 'http://localhost:5000/api/auth/google/login'}
                      className="flex items-center justify-center gap-2 py-3 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 font-bold transition-colors text-sm"
                    >
                      <GoogleIcon /> Google
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="forgot"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <button 
                    onClick={() => { setViewMode('login'); setResetMessage(''); }}
                    className="flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors mb-8"
                  >
                    <ArrowLeft size={16} /> Back to Login
                  </button>

                  <div className="mb-10">
                    <h1 className="text-4xl font-bold text-zinc-900 dark:text-white tracking-tight">Reset Password</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 text-base mt-3 font-medium">Enter your email to receive a secure reset link.</p>
                  </div>

                  {resetMessage && (
                    <div className={`p-4 rounded-lg mb-6 text-sm font-bold border ${
                      resetMessage.includes('sent') 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                        : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
                    }`}>
                      {resetMessage}
                    </div>
                  )}

                  <form onSubmit={handleForgotPasswordSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-2">Email Address</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-400">
                          <Mail size={18} />
                        </div>
                        <input 
                          type="email" 
                          required
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          className="w-full pl-11 pr-4 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500 transition-colors font-medium text-sm"
                          placeholder="name@example.com"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={isLoading}
                      className="w-full py-4 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold flex items-center justify-center transition-colors disabled:opacity-70 mt-6 text-base"
                    >
                      {isLoading ? 'Sending Link...' : 'Send Reset Link'}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
