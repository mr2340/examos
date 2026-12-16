import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle, Sparkles, X, UserCheck } from 'lucide-react';

const ALERTS_DATA = [
  {
    icon: <CheckCircle size={16} className="text-emerald" style={{ color: '#10b981' }} />,
    title: "Project Deployment Finalized",
    text: "DosePal Pod just finalized HealthTech security audit constraints.",
    time: "Just now"
  },
  {
    icon: <UserCheck size={16} className="text-secondary" style={{ color: '#f59e0b' }} />,
    title: "Academy Admission Claimed",
    text: "Emmanuel from Ibadan secured a seat in Full-Stack Mastery track.",
    time: "2m ago"
  },
  {
    icon: <Sparkles size={16} className="text-primary" style={{ color: '#8b5cf6' }} />,
    title: "Web Promo Slot Claimed",
    text: "New inquiry initiated checkout for the ₦10k Business Landing Page build.",
    time: "5m ago"
  },
  {
    icon: <CheckCircle size={16} className="text-emerald" style={{ color: '#10b981' }} />,
    title: "SLA Framework Active",
    text: "TPI (TNG Poly) continuous student portal load optimization successful.",
    time: "12m ago"
  }
];

const LiveAlerts = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Initial warmup wait before showing first notification
    const initialTimer = setTimeout(() => {
      setIsVisible(true);
    }, 4000);

    return () => clearTimeout(initialTimer);
  }, []);

  useEffect(() => {
    let hideTimer;
    let nextTimer;

    if (isVisible) {
      // Keep visible for 6 seconds, then hide
      hideTimer = setTimeout(() => {
        setIsVisible(false);
      }, 6000);
    } else {
      // Stay hidden for 8 seconds, then advance item index and show
      nextTimer = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % ALERTS_DATA.length);
        setIsVisible(true);
      }, 8000);
    }

    return () => {
      clearTimeout(hideTimer);
      clearTimeout(nextTimer);
    };
  }, [isVisible]);

  const currentAlert = ALERTS_DATA[currentIndex];

  return (
    <div className="live-alerts-wrapper">
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, x: -50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="live-alert-card"
          >
            <div className="alert-icon-left">
              {currentAlert.icon}
            </div>
            
            <div className="alert-content">
              <div className="alert-top">
                <span className="alert-title">{currentAlert.title}</span>
                <span className="alert-time">{currentAlert.time}</span>
              </div>
              <p className="alert-desc">{currentAlert.text}</p>
            </div>

            <button 
              onClick={() => setIsVisible(false)}
              className="alert-dismiss-btn"
              aria-label="Dismiss Alert"
            >
              <X size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LiveAlerts;
