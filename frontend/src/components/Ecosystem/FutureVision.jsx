import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Mic, Smartphone, UserPlus } from 'lucide-react';

const FutureVision = () => {
  const roadmap = [
    { icon: <MessageCircle size={20} />, title: "WhatsApp AI Tutor", status: "In Development", quarter: "Q3 2026" },
    { icon: <Mic size={20} />, title: "Voice-Based Learning", status: "Research Phase", quarter: "Q4 2026" },
    { icon: <Smartphone size={20} />, title: "Native Mobile App", status: "Beta Testing", quarter: "Q1 2027" },
    { icon: <UserPlus size={20} />, title: "Virtual AI Companion", status: "Concept", quarter: "Q2 2027" }
  ];

  return (
    <section className="eco-section" style={{ background: 'var(--eco-bg)' }}>
      <div className="eco-container">
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>The <span className="text-gradient">Roadmap</span></h2>
          <p style={{ fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', color: 'var(--eco-text-secondary)' }}>
            We're continuously evolving. Here is a glimpse into the future of the GHDcodes ecosystem.
          </p>
        </div>

        <div className="eco-grid-2">
          {roadmap.map((item, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-panel"
              style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', color: 'var(--eco-primary)' }}>
                  {item.icon}
                </div>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem' }}>{item.title}</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--eco-text-muted)' }}>Target: {item.quarter}</p>
                </div>
              </div>
              <div style={{ fontSize: '0.8rem', padding: '4px 12px', border: '1px solid var(--eco-border)', borderRadius: '20px', color: 'var(--eco-text-secondary)' }}>
                {item.status}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FutureVision;
