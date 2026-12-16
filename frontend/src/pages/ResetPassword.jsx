import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import HeroImg from '../assets/hero.jpg';

const ResetPassword = ({ token }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    
    try {
      const res = await fetch(`/api/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      
      if (res.ok) {
        setIsSuccess(true);
        setMessage('Password reset successful! You can now log in.');
      } else {
        setMessage(data.message || 'Failed to reset password. The link might be expired.');
      }
    } catch (err) {
      setMessage('Connection to server failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-split-container">
        {/* Left Side: Professional Academy Banner */}
        <div className="auth-banner-side" style={{ backgroundImage: `url(${HeroImg})` }}>
          <div className="banner-bg-grid" />
        </div>

        {/* Right Side: Reset Password Form */}
        <div className="auth-form-side">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="auth-header">
              <div className="auth-logo">{'</>'}</div>
              <h1>Set New Password</h1>
              <p>Enter your new password below to secure your account.</p>
            </div>

            {message && (
              <div style={{ padding: '1rem', background: isSuccess ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: isSuccess ? '#10b981' : '#ef4444', borderRadius: '12px', marginBottom: '1.5rem', border: `1px solid ${isSuccess ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}` }}>
                {message}
              </div>
            )}

            {!isSuccess ? (
              <form onSubmit={handleSubmit} className="auth-form">
                <div className="input-group">
                  <label>New Password</label>
                  <div className="input-wrapper">
                    <Lock size={18} className="input-icon" />
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="Min. 8 characters"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button 
                      type="button" 
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary auth-btn" disabled={isLoading}>
                  {isLoading ? 'Resetting...' : 'Update Password'}
                  {!isLoading && <ArrowRight size={18} />}
                </button>
              </form>
            ) : (
              <div className="mt-6 flex flex-col gap-4">
                <button 
                  className="btn btn-primary auth-btn" 
                  onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'login' }))}
                >
                  Go to Login <ArrowRight size={18} />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
