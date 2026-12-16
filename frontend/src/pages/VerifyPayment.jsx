import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const VerifyPayment = () => {
  const [status, setStatus] = useState('verifying');
  const { token } = useAuth();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const reference = urlParams.get('reference');

    if (reference && token) {
      verify(reference);
    } else {
      setStatus('error');
    }
  }, [token]);

  const verify = async (ref) => {
    try {
      const res = await apiService.verifyPayment(ref, token);
      if (res.success) {
        setStatus('success');
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'dashboard' }));
        }, 3000);
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className="verify-page" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="verify-card"
        style={{ textAlign: 'center', padding: '4rem', background: 'rgba(255,255,255,0.02)', borderRadius: '40px', border: '1px solid var(--border)', maxWidth: '500px' }}
      >
        {status === 'verifying' && (
          <>
            <Loader2 className="animate-spin" size={64} style={{ color: 'var(--primary)', margin: '0 auto 2rem' }} />
            <h2 style={{ fontSize: '2rem', fontWeight: 900 }}>Verifying Transaction</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Please do not refresh the page while we confirm your payment with Paystack.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle size={64} style={{ color: '#10b981', margin: '0 auto 2rem' }} />
            <h2 style={{ fontSize: '2rem', fontWeight: 900 }}>Payment Successful!</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Welcome to the Academy. Your enrollment is complete. Redirecting to your dashboard...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle size={64} style={{ color: '#ef4444', margin: '0 auto 2rem' }} />
            <h2 style={{ fontSize: '2rem', fontWeight: 900 }}>Payment Failed</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>We couldn't verify your payment. Please contact support if you were debited.</p>
            <button 
              className="btn btn-primary" 
              style={{ marginTop: '2rem' }}
              onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'courses' }))}
            >
              Back to Courses
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default VerifyPayment;
