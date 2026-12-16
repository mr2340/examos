import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Building2, Globe, Server, Bot } from 'lucide-react';

const AgencyShowcase = ({ navigateTo }) => {
  const services = [
    { icon: <Globe size={24} />, title: "Business Websites", desc: "High-conversion, stunning landing pages and corporate sites." },
    { icon: <Building2 size={24} />, title: "School Management Systems", desc: "Full-scale portals for grades, fees, e-learning, and admin operations." },
    { icon: <Server size={24} />, title: "Enterprise Platforms", desc: "Custom SaaS dashboards, ERPs, and internal tools." },
    { icon: <Bot size={24} />, title: "AI-Powered Solutions", desc: "Custom AI integrations, chatbots, and automated workflows." }
  ];

  return (
    <section className="eco-section" style={{ position: 'relative' }}>
      <div className="eco-glow-bg" style={{ bottom: '-200px', left: '-200px', top: 'auto', right: 'auto', background: 'radial-gradient(circle, rgba(14, 165, 233, 0.1) 0%, rgba(10,10,10,0) 70%)' }}></div>
      
      <div className="eco-container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="eco-grid-2">
          <div>
            <div className="eco-badge">
              <Briefcase size={16} style={{ marginRight: '6px' }} />
              GHD Agency
            </div>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '24px' }}>
              We Don't Just Teach Technology.<br />
              <span className="text-gradient-purple">We Build It.</span>
            </h2>
            <p style={{ fontSize: '1.1rem', color: 'var(--eco-text-secondary)', marginBottom: '32px' }}>
              Our elite engineering pods don't just instruct—they deliver shipped products. From school infrastructure to advanced AI SaaS platforms, we architect solutions that scale.
            </p>
            
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 40px 0' }}>
              {services.map((srv, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '20px' }}>
                  <div style={{ color: 'var(--eco-primary)', marginTop: '4px' }}>{srv.icon}</div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{srv.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--eco-text-secondary)' }}>{srv.desc}</p>
                  </div>
                </li>
              ))}
            </ul>

            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                 // Trigger Booking Modal or navigate
                 document.dispatchEvent(new CustomEvent('openBookingModal'));
                 if(navigateTo) navigateTo('services');
              }}
              className="eco-btn eco-btn-primary"
            >
              Book a Consultation
            </motion.a>
          </div>

          {/* Project Showcase Cards (Abstract Representation) */}
          <div style={{ position: 'relative', height: '500px' }}>
            <motion.div 
              className="glass-panel"
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              style={{ position: 'absolute', top: '10%', right: '5%', width: '80%', padding: '24px', zIndex: 2 }}
            >
              <div style={{ width: '100%', height: '120px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '16px' }}></div>
              <h4 style={{ margin: '0 0 8px 0' }}>FinTech Dashboard</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--eco-text-muted)' }}>React, Node.js, PostgreSQL</p>
            </motion.div>

            <motion.div 
              className="glass-panel"
              initial={{ y: 80, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              style={{ position: 'absolute', top: '40%', left: '0', width: '70%', padding: '24px', zIndex: 3, background: 'rgba(20, 20, 25, 0.8)' }}
            >
              <div style={{ width: '100%', height: '80px', background: 'rgba(124, 58, 237, 0.1)', borderRadius: '8px', marginBottom: '16px' }}></div>
              <h4 style={{ margin: '0 0 8px 0' }}>University LMS Portal</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--eco-text-muted)' }}>AI Integrations, Video Streaming</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AgencyShowcase;
