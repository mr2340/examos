import React from 'react';
import { motion } from 'framer-motion';
import { WifiOff, ShieldAlert, Cpu } from 'lucide-react';

const OurMission = () => {
  return (
    <section className="eco-section" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="eco-container">
        <div className="eco-grid-2">
          
          {/* Narrative */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 style={{ fontSize: '2.5rem', marginBottom: '24px' }}>
              Empowering Africa's Next Generation of <span className="text-gradient">Builders.</span>
            </h2>
            <p style={{ fontSize: '1.1rem', color: 'var(--eco-text-secondary)', marginBottom: '24px', lineHeight: '1.8' }}>
              We started GHDcodes because we saw a gap. Traditional tech education is often disconnected from real-world engineering. Furthermore, African students face unique challenges: expensive internet, limited access to Senior developer mentorship, and isolated learning environments.
            </p>
            <p style={{ fontSize: '1.1rem', color: 'var(--eco-text-secondary)', marginBottom: '0', lineHeight: '1.8' }}>
              We built this ecosystem to democratize access to elite AI intelligence and high-load engineering practices. We are not just an online course marketplace; we are an incubator for builders.
            </p>
          </motion.div>

          {/* Challenge Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ color: '#f43f5e' }}><WifiOff size={24} /></div>
              <div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>Data Constraints</h4>
                <p style={{ margin: 0, color: 'var(--eco-text-muted)', fontSize: '0.9rem' }}>Heavy video courses drain data. Our AI tools provide text-first, offline-capable micro-learning.</p>
              </div>
            </div>
            
            <div className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ color: '#f59e0b' }}><ShieldAlert size={24} /></div>
              <div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>Mentorship Deficit</h4>
                <p style={{ margin: 0, color: 'var(--eco-text-muted)', fontSize: '0.9rem' }}>Accessing Senior engineers is hard. Our AI Project Reviewer gives instant, enterprise-grade feedback.</p>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ color: '#0ea5e9' }}><Cpu size={24} /></div>
              <div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>AI Accessibility</h4>
                <p style={{ margin: 0, color: 'var(--eco-text-muted)', fontSize: '0.9rem' }}>Advanced AI models are often paywalled globally. We integrate Gemini directly into the tuition framework.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default OurMission;
