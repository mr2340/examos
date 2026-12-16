import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock, User, ArrowRight, ShieldCheck, Eye, EyeOff, Phone, ArrowLeft, ChevronDown, Check, AlertCircle, CheckCircle2, Loader2, Code2 } from 'lucide-react';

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

const countries = [
  { name: 'United States', code: 'US', dial: '+1' },
  { name: 'United Kingdom', code: 'GB', dial: '+44' },
  { name: 'Canada', code: 'CA', dial: '+1' },
  { name: 'Australia', code: 'AU', dial: '+61' },
  { name: 'Nigeria', code: 'NG', dial: '+234' },
  { name: 'South Africa', code: 'ZA', dial: '+27' },
  { name: 'Kenya', code: 'KE', dial: '+254' },
  { name: 'Ghana', code: 'GH', dial: '+233' },
  { name: 'Rwanda', code: 'RW', dial: '+250' }
];

const CustomCountrySelect = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selectedCountry = countries.find(c => c.code === value) || countries[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative h-full" ref={dropdownRef} style={{ width: '100px' }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full h-full px-3 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-l-xl outline-none text-zinc-900 dark:text-white"
      >
        <img src={`https://flagcdn.com/w40/${selectedCountry.code.toLowerCase()}.png`} alt="flag" className="w-5 h-[14px] object-cover rounded-sm mr-2 shrink-0" />
        <span className="text-sm font-semibold">{selectedCountry.code}</span>
        <ChevronDown size={14} className="text-zinc-400 shrink-0" />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-0 top-full mt-2 w-64 max-h-64 overflow-y-auto bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl z-50 p-1"
          >
            {countries.map(c => (
              <button
                key={c.code}
                type="button"
                onClick={() => { onChange(c.code); setIsOpen(false); }}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-left transition-colors ${value === c.code ? 'bg-purple-50 dark:bg-purple-900/20' : 'hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}
              >
                <img src={`https://flagcdn.com/w40/${c.code.toLowerCase()}.png`} alt="flag" className="w-6 h-4 object-cover rounded-sm shrink-0" />
                <div className="flex flex-col flex-1">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white leading-tight">{c.name}</span>
                  <span className="text-[10px] text-zinc-500">{c.dial}</span>
                </div>
                {value === c.code && <Check size={14} className="text-purple-600" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const slideVariants = {
  hidden: (direction) => ({ x: direction > 0 ? 40 : -40, opacity: 0 }),
  visible: { x: 0, opacity: 1, transition: { duration: 0.4, ease: "easeOut" } },
  exit: (direction) => ({ x: direction < 0 ? 40 : -40, opacity: 0, transition: { duration: 0.3, ease: "easeIn" } })
};

const SignupPage = () => {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '', country: 'US', state: '', city: '', referralSource: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState('signup');
  const [otpCode, setOtpCode] = useState('');
  const [tosAccepted, setTosAccepted] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ loading: false, available: null, message: '' });

  const { login } = useAuth();
  const { showAlert } = useAlert();
  const { theme } = useTheme();

  useEffect(() => {
    if (!formData.email || !formData.email.includes('@')) {
      setEmailStatus({ loading: false, available: null, message: '' });
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      setEmailStatus({ loading: true, available: null, message: '' });
      try {
        const res = await fetch('/api/auth/check-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: formData.email }) });
        const data = await res.json();
        setEmailStatus({ loading: false, available: data.isAvailable, message: data.message });
      } catch (err) { setEmailStatus({ loading: false, available: null, message: '' }); }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [formData.email]);

  const handleNextStep = (e) => {
    e.preventDefault();
    if (step === 1 && emailStatus.available === false) return;
    setDirection(1); setStep(prev => prev + 1);
  };
  const handlePrevStep = () => { setDirection(-1); setStep(prev => prev - 1); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) return showAlert('Error', 'Passwords do not match!', 'error');
    if (!tosAccepted) return showAlert('Error', 'Please accept the Terms of Service.', 'error');

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
      const data = await res.json();
      if (res.ok) {
        if (data.requiresVerification) setViewMode('verify');
        else {
          login(data.data?.user || data.user, data.token);
          window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'dashboard' }));
        }
      } else showAlert('Registration Failed', data.message || 'Registration failed', 'error');
    } catch (err) { showAlert('Error', 'Connection failed', 'error'); } 
    finally { setIsLoading(false); }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/verify-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: formData.email, otpCode }) });
      const data = await res.json();
      if (res.ok) {
         login(data.data.user, data.token);
         showAlert('Verification Successful', 'Welcome to GHDcodes Academy!', 'success');
         window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'dashboard' }));
      } else showAlert('Verification Failed', data.message || 'Verification failed', 'error');
    } catch (err) { showAlert('Error', 'Connection failed', 'error'); } 
    finally { setIsLoading(false); }
  };

  const calculateStrength = (pass) => {
    let score = 0;
    if (!pass) return 0;
    if (pass.length >= 8) score += 20;
    if (/[A-Z]/.test(pass)) score += 20;
    if (/[a-z]/.test(pass)) score += 20;
    if (/[0-9]/.test(pass)) score += 20;
    if (/[^A-Za-z0-9]/.test(pass)) score += 20;
    return score;
  };
  const pwdStrength = calculateStrength(formData.password);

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
            onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'login' }))}
            className="px-6 py-2.5 bg-transparent border border-purple-600 text-purple-600 dark:text-purple-400 font-bold rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors z-10 bg-white dark:bg-black text-sm"
          >
            Login Here
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 pt-32 pb-12 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[500px] bg-white dark:bg-[#0a0a0a] rounded-3xl shadow-sm border border-zinc-100 dark:border-zinc-800 overflow-hidden"
        >
          <div className="p-8 md:p-12">
          
          {viewMode === 'signup' ? (
            <>
              {/* Progress Indicator */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex gap-2">
                  {[1, 2, 3].map(s => (
                    <div key={s} className={`h-1.5 w-10 rounded-full transition-colors duration-500 ${step >= s ? 'bg-purple-600' : 'bg-zinc-200 dark:bg-zinc-800'}`} />
                  ))}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">Step {step} of 3</span>
              </div>

              <div className="mb-10">
                <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 dark:text-white tracking-tight">
                  {step === 1 && "Create Account"}
                  {step === 2 && "Contact Details"}
                  {step === 3 && "Secure Account"}
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 text-base mt-3 font-medium">
                  {step === 1 && "Join the GHDcodes engineering community."}
                  {step === 2 && "Where can we reach you?"}
                  {step === 3 && "Keep your account safe."}
                </p>
              </div>

              <div className="relative overflow-hidden min-h-[300px]">
                <AnimatePresence custom={direction} mode="wait">
                  {step === 1 && (
                    <motion.form key="step1" custom={direction} variants={slideVariants} initial="hidden" animate="visible" exit="exit" onSubmit={handleNextStep} className="space-y-4 w-full">
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <button type="button" onClick={() => window.location.href = 'http://localhost:5000/api/auth/github/login'} className="flex items-center justify-center py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                          <GithubIcon />
                        </button>
                        <button type="button" onClick={() => window.location.href = 'http://localhost:5000/api/auth/google/login'} className="flex items-center justify-center py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                          <GoogleIcon />
                        </button>
                      </div>

                      <div className="relative flex items-center justify-center mb-4">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-200 dark:border-zinc-800" /></div>
                        <span className="relative bg-white dark:bg-[#0a0a0a] px-4 text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Or</span>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Full Name</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400"><User size={18} /></div>
                          <input 
                          type="text" 
                          required 
                          value={formData.name} 
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500 transition-colors font-medium text-sm"
                          placeholder="John Doe"
                        /></div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Email Address</label>
                        <div className="relative">
                          <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${emailStatus.available === false ? 'text-rose-500' : emailStatus.available === true ? 'text-emerald-500' : 'text-zinc-400'}`}><Mail size={18} /></div>
                          <input 
                          type="email" 
                          required 
                          value={formData.email} 
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className={`w-full pl-11 pr-10 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none transition-colors font-medium text-sm ${emailStatus.available === false ? 'border-rose-500 focus:border-rose-500' : emailStatus.available === true ? 'border-emerald-500 focus:border-emerald-500' : 'border-zinc-200 dark:border-zinc-800 focus:border-purple-500'}`}
                          placeholder="name@example.com"
                        />  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            {emailStatus.loading && <Loader2 size={16} className="text-zinc-400 animate-spin" />}
                            {emailStatus.available === true && <CheckCircle2 size={16} className="text-emerald-500" />}
                            {emailStatus.available === false && <AlertCircle size={16} className="text-rose-500" />}
                          </div>
                        </div>
                        {emailStatus.message && <p className={`text-[10px] font-bold mt-1.5 ${emailStatus.available ? 'text-emerald-500' : 'text-rose-500'}`}>{emailStatus.message}</p>}
                      </div>

                      <button type="submit" disabled={emailStatus.available === false} className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium flex justify-center items-center gap-2 transition-all disabled:opacity-50 mt-4">
                        Continue <ArrowRight size={16} />
                      </button>
                    </motion.form>
                  )}

                  {step === 2 && (
                    <motion.form key="step2" custom={direction} variants={slideVariants} initial="hidden" animate="visible" exit="exit" onSubmit={handleNextStep} className="space-y-4 w-full">
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                        <div className="flex h-[46px]">
                          <CustomCountrySelect value={formData.country} onChange={val => setFormData({...formData, country: val})} />
                          <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400"><Phone size={18} /></div>
                            <input type="tel" required autoFocus value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full h-full pl-10 pr-4 bg-zinc-100 dark:bg-zinc-900 border-y border-r border-zinc-200 dark:border-zinc-800 rounded-r-xl text-zinc-900 dark:text-white focus:ring-2 focus:ring-purple-500/50 outline-none" placeholder="Phone number" />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">State</label>
                          <input 
                          type="text" 
                          required 
                          value={formData.state} 
                          onChange={(e) => setFormData({...formData, state: e.target.value})}
                          className="w-full px-4 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500 transition-colors font-medium text-sm"
                          placeholder="e.g. Lagos State"
                        /></div>
                        <div>
                          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">City</label>
                          <input 
                          type="text" 
                          required 
                          value={formData.city} 
                          onChange={(e) => setFormData({...formData, city: e.target.value})}
                          className="w-full px-4 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500 transition-colors font-medium text-sm"
                          placeholder="e.g. Lagos"
                        /></div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">How did you hear about us?</label>
                        <div className="relative">
                          <select value={formData.referralSource} onChange={e => setFormData({...formData, referralSource: e.target.value})} className="w-full px-4 py-2.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:ring-2 focus:ring-purple-500/50 outline-none appearance-none">
                            <option value="" disabled>Select...</option>
                            <option value="Google">Google Search</option>
                            <option value="YouTube">YouTube</option>
                            <option value="Twitter">Twitter / X</option>
                            <option value="Friend">Friend</option>
                            <option value="Other">Other</option>
                          </select>
                          <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                        </div>
                      </div>

                      <div className="flex gap-3 mt-6">
                        <button type="button" onClick={handlePrevStep} className="w-1/3 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white rounded-xl font-medium flex justify-center items-center gap-2 transition-colors">
                          <ArrowLeft size={16} /> Back
                        </button>
                        <button type="submit" className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium flex justify-center items-center gap-2 transition-all">
                          Continue <ArrowRight size={16} />
                        </button>
                      </div>
                    </motion.form>
                  )}

                  {step === 3 && (
                    <motion.form key="step3" custom={direction} variants={slideVariants} initial="hidden" animate="visible" exit="exit" onSubmit={handleSubmit} className="space-y-4 w-full">
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Create Password</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400"><Lock size={18} /></div>
                          <input 
                          type={showPassword ? "text" : "password"} 
                          required 
                          value={formData.password} 
                          onChange={(e) => setFormData({...formData, password: e.target.value})}
                          className="w-full pl-11 pr-11 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500 transition-colors font-medium text-sm"
                          placeholder="••••••••"
                        />  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                        <div className="flex gap-1 h-1 mt-2">
                          {[20, 40, 60, 80, 100].map(s => (
                            <div key={s} className={`flex-1 rounded-full transition-colors ${pwdStrength >= s ? (pwdStrength <= 40 ? 'bg-rose-500' : pwdStrength <= 60 ? 'bg-yellow-500' : 'bg-emerald-500') : 'bg-zinc-200 dark:bg-zinc-800'}`} />
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Confirm Password</label>
                        <div className="relative">
                          <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${formData.confirmPassword && formData.password !== formData.confirmPassword ? 'text-rose-500' : 'text-zinc-400'}`}><ShieldCheck size={18} /></div>
                          <input 
                          type={showConfirmPassword ? "text" : "password"} 
                          required 
                          value={formData.confirmPassword} 
                          onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                          className={`w-full pl-11 pr-11 py-3.5 bg-[#F8FAFC] dark:bg-zinc-900 border rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none transition-colors font-medium text-sm ${formData.confirmPassword && formData.password !== formData.confirmPassword ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 dark:border-zinc-800 focus:border-purple-500'}`}
                          placeholder="••••••••"
                        />
                          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>

                      <label className="flex items-start gap-3 mt-4 cursor-pointer group hover:bg-zinc-50 dark:hover:bg-zinc-900/50 p-2 rounded-xl transition-colors">
                        <div className="relative flex items-center justify-center mt-0.5 shrink-0">
                          <input type="checkbox" className="peer sr-only" required checked={tosAccepted} onChange={e => setTosAccepted(e.target.checked)} />
                          <div className="w-5 h-5 rounded border-2 border-zinc-300 dark:border-zinc-700 peer-checked:border-purple-500 peer-checked:bg-purple-500 transition-all flex items-center justify-center">
                            <Check size={14} className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={3} />
                          </div>
                        </div>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                          I agree to the <Link to="/terms" target="_blank" className="text-purple-600 dark:text-purple-400 font-bold hover:underline">Terms of Service</Link> and <Link to="/privacy" target="_blank" className="text-purple-600 dark:text-purple-400 font-bold hover:underline">Privacy Policy</Link>
                        </span>
                      </label>

                      <div className="flex gap-3 mt-6">
                        <button type="button" onClick={handlePrevStep} className="w-1/3 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white rounded-xl font-medium flex justify-center items-center gap-2 transition-colors">
                          <ArrowLeft size={16} /> Back
                        </button>
                        <button 
                          type="submit" 
                          disabled={isLoading || !tosAccepted} 
                          className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                        >  {isLoading ? 'Creating...' : 'Finish Signup'}
                          {!isLoading && <ArrowRight size={16} />}
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>

              <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Already a student?{' '}
                <button onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'login' }))} className="font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors">
                  Sign In Instead
                </button>
              </p>
            </>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Mail size={32} />
              </div>
              <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white tracking-tight mb-3">Verify Email</h1>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-8">
                We sent a 6-digit code to <strong className="text-zinc-900 dark:text-white">{formData.email}</strong>.<br/>It expires in 15 minutes.
              </p>

              <form onSubmit={handleVerifySubmit} className="space-y-6 text-left">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Verification Code</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400"><ShieldCheck size={18} /></div>
                    <input type="text" required maxLength={6} value={otpCode} onChange={e => setOtpCode(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:ring-2 focus:ring-purple-500/50 outline-none tracking-[0.5em] text-center font-black text-lg" placeholder="000000" />
                  </div>
                </div>

                <button type="submit" disabled={isLoading} className="w-full py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white rounded-xl font-medium flex justify-center items-center gap-2 transition-all shadow-lg shadow-purple-500/25 disabled:opacity-70">
                  {isLoading ? 'Verifying...' : 'Complete Verification'}
                  {!isLoading && <ArrowRight size={16} />}
                </button>
              </form>
            </motion.div>
          )}
        </div>
      </motion.div>
      </div>
    </div>
  );
};

export default SignupPage;
