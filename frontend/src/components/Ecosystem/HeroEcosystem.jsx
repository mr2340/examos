import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Code, BrainCircuit, Users } from 'lucide-react';

const HeroEcosystem = ({ navigateTo }) => {
  return (
    <section className="eco-section" style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      <div className="eco-glow-bg" style={{ top: '-10%', left: '50%', transform: 'translateX(-50%)', width: '800px', height: '800px' }}></div>
      
      <div className="eco-container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="eco-badge">
            <BrainCircuit size={16} style={{ marginRight: '6px' }} />
            GHDcodes v2.0 is Live
          </div>
          
          <h1 style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', lineHeight: '1.1', marginBottom: '24px' }}>
            Learn. Build. Get Reviewed.<br />
            <span className="text-gradient-purple">Powered by AI.</span>
          </h1>
          
          <p style={{ fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 40px', color: 'var(--eco-text-secondary)' }}>
            Africa's premier dual-engine ecosystem. Whether you're mastering high-income skills with our AI Tutor or scaling your business with our elite engineering agency, your growth starts here.
          </p>
          
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigateTo('dashboard')}
              className="eco-btn eco-btn-primary"
            >
              Try AI Tutor <ArrowRight size={18} />
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigateTo('courses')}
              className="eco-btn eco-btn-secondary"
            >
              <Code size={18} /> Explore Academy
            </motion.a>
            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigateTo('services')}
              className="eco-btn eco-btn-outline"
            >
              <Users size={18} /> Hire Our Agency
            </motion.a>
          </div>
        </motion.div>
        
        {/* Abstract 3D/Ecosystem Visual placeholder */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="glass-panel"
          style={{ marginTop: '60px', padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px', background: 'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0) 100%)' }}
        >
          <div style={{ textAlign: 'center', opacity: 0.5 }}>
            <BrainCircuit size={64} color="var(--eco-primary)" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.5rem', color: 'var(--eco-text-primary)' }}>Ecosystem Neural Network</h3>
            <p>Interactive Visual Pending</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroEcosystem;
