import { motion } from 'framer-motion';
import { MessageCircle, Mic, Smartphone, UserPlus, ArrowRight } from 'lucide-react';

const FutureVision = () => {
  const roadmap = [
    { 
      icon: <MessageCircle size={24} />, 
      title: "WhatsApp AI Tutor", 
      status: "In Development", 
      quarter: "Q3 2026", 
      color: "#10B981",
      desc: "Access the AI Tutor directly from WhatsApp for low-data, zero-friction learning on the go.",
      progress: 75
    },
    { 
      icon: <Mic size={24} />, 
      title: "Voice-Based Learning", 
      status: "Research Phase", 
      quarter: "Q4 2026", 
      color: "#F59E0B",
      desc: "Interact with your courses using natural voice commands for a true hands-free experience.",
      progress: 30
    },
    { 
      icon: <Smartphone size={24} />, 
      title: "Native Mobile App", 
      status: "Beta Testing", 
      quarter: "Q1 2027", 
      color: "#3B82F6",
      desc: "Download the GHDcodes iOS and Android app for offline access to video courses and sandboxes.",
      progress: 90
    },
    { 
      icon: <UserPlus size={24} />, 
      title: "Virtual AI Companion", 
      status: "Concept", 
      quarter: "Q2 2027", 
      color: "#7C3AED",
      desc: "A persistent, personalized AI avatar that tracks your learning journey and guides you 24/7.",
      progress: 10
    }
  ];

  return (
    <section className="services-section" style={{ position: 'relative' }}>
      {/* Background ambient glow */}
      <div className="hero-bg-glow-1" style={{ opacity: 0.2, top: '20%', left: '10%' }} />

      <div className="container">
        <div className="section-header centered">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="hero-badge"
            style={{ margin: '0 auto 1.5rem auto' }}
          >
            <span className="badge-dot" />
            <span>The Roadmap</span>
          </motion.div>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            What's <span className="gradient-text">Next?</span>
          </motion.h2>
          <motion.p
            className="section-subtitle"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            We are continuously evolving. Here is a glimpse into the cutting-edge tools currently brewing in the GHDcodes labs.
          </motion.p>
        </div>

        <div className="services-grid" style={{ marginTop: '4rem', gap: '2.5rem' }}>
          {roadmap.map((item, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -8, scale: 1.02 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="service-card"
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                position: 'relative',
                overflow: 'hidden',
                padding: '2rem',
                borderTop: `3px solid ${item.color}`
              }}
            >
              {/* Abstract Background Graphic */}
              <div style={{ 
                position: 'absolute', 
                top: '-20%', 
                right: '-10%', 
                width: '150px', 
                height: '150px', 
                background: `radial-gradient(circle, ${item.color}20 0%, transparent 70%)`,
                borderRadius: '50%',
                zIndex: 0
              }} />

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  <div style={{ 
                    padding: '1rem', 
                    background: `${item.color}15`, 
                    color: item.color, 
                    borderRadius: '12px',
                    boxShadow: `0 4px 20px ${item.color}20`
                  }}>
                    {item.icon}
                  </div>
                  <div style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: 'bold', 
                    letterSpacing: '1px', 
                    padding: '6px 14px', 
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)', 
                    borderRadius: '20px', 
                    color: 'var(--text-primary)',
                    textTransform: 'uppercase'
                  }}>
                    {item.quarter}
                  </div>
                </div>
                
                <h3 className="service-title" style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>{item.title}</h3>
                <p className="service-desc" style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.6' }}>
                  {item.desc}
                </p>

                {/* Status & Progress Bar */}
                <div style={{ marginTop: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Status</span>
                    <span style={{ color: item.color, fontWeight: '600' }}>{item.status}</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'var(--bg-secondary)', borderRadius: '10px', overflow: 'hidden' }}>
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.progress}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.5 }}
                      style={{ height: '100%', background: item.color, borderRadius: '10px' }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FutureVision;
