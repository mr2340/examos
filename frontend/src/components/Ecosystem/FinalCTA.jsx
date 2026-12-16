import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Code, Users } from 'lucide-react';

const FinalCTA = ({ navigateTo }) => {
  return (
    <section className="eco-section" style={{ padding: '120px 0', background: 'var(--eco-bg-surface)', position: 'relative', overflow: 'hidden' }}>
      <div className="eco-glow-bg" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '1000px', height: '1000px', opacity: 0.5 }}></div>
      
      <div className="eco-container" style={{ position: 'relative', zIndex: 1 }}>
        <motion.div 
          className="glass-panel"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ padding: '80px 40px', textAlign: 'center', background: 'rgba(20, 20, 25, 0.6)', border: '1px solid rgba(124, 58, 237, 0.3)' }}
        >
          <h2 style={{ fontSize: '3rem', marginBottom: '24px' }}>
            Start Your Journey With <span className="text-gradient-purple">GHDcodes.</span>
          </h2>
          <p style={{ fontSize: '1.2rem', color: 'var(--eco-text-secondary)', maxWidth: '700px', margin: '0 auto 48px' }}>
            Join thousands of learners and businesses scaling with Africa's leading AI-powered ecosystem.
          </p>
          
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigateTo('dashboard')}
              className="eco-btn eco-btn-primary"
              style={{ padding: '16px 32px', fontSize: '1.1rem' }}
            >
              Try AI Tutor <ArrowRight size={20} />
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigateTo('courses')}
              className="eco-btn eco-btn-secondary"
              style={{ padding: '16px 32px', fontSize: '1.1rem' }}
            >
              <Code size={20} /> Explore Courses
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigateTo('services')}
              className="eco-btn eco-btn-outline"
              style={{ padding: '16px 32px', fontSize: '1.1rem' }}
            >
              <Users size={20} /> Hire Our Team
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FinalCTA;
