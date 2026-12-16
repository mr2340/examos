import { motion } from 'framer-motion';
import { Briefcase, Building2, Globe, Server, Bot, ArrowRight } from 'lucide-react';

const AgencyShowcase = () => {
  const services = [
    { icon: <Globe size={24} />, title: "Business Websites", desc: "High-conversion, stunning landing pages and corporate sites." },
    { icon: <Building2 size={24} />, title: "School Management Systems", desc: "Full-scale portals for grades, fees, e-learning, and admin operations." },
    { icon: <Server size={24} />, title: "Enterprise Platforms", desc: "Custom SaaS dashboards, ERPs, and internal tools." },
    { icon: <Bot size={24} />, title: "AI-Powered Solutions", desc: "Custom AI integrations, chatbots, and automated workflows." }
  ];

  return (
    <section className="services-section" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="hero-bg-glow-2" style={{ opacity: 0.3, right: '-10%', bottom: '-10%' }} />
      
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem', alignItems: 'center' }}>
          
          {/* Left Column: Copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="hero-badge"
              style={{ margin: '0 0 1.5rem 0' }}
            >
              <Briefcase size={14} className="icon-orange" style={{ marginRight: '6px' }} />
              <span>GHD Agency</span>
            </motion.div>

            <motion.h2
              className="section-title"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              style={{ textAlign: 'left', margin: '0 0 1.5rem 0' }}
            >
              We Don't Just Teach Technology.<br />
              <span className="gradient-text-alt">We Build It.</span>
            </motion.h2>

            <motion.p
              className="section-subtitle"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              style={{ textAlign: 'left', margin: '0 0 2.5rem 0', maxWidth: '100%' }}
            >
              Our elite engineering pods don't just instruct—they deliver shipped products. From school infrastructure to advanced AI SaaS platforms, we architect solutions that scale.
            </motion.p>
            
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 3rem 0' }}>
              {services.map((srv, idx) => (
                <motion.li 
                  key={idx} 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + (idx * 0.1) }}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' }}
                >
                  <div style={{ color: 'var(--primary)', marginTop: '4px' }}>{srv.icon}</div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem 0', color: 'var(--text-primary)' }}>{srv.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>{srv.desc}</p>
                  </div>
                </motion.li>
              ))}
            </ul>

            <motion.button 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.7 }}
              className="btn btn-blue"
              onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
            >
              Book a Consultation
              <ArrowRight size={18} />
            </motion.button>
          </div>

          {/* Right Column: Abstract Projects */}
          <div style={{ position: 'relative', height: '500px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <motion.div 
              className="service-card"
              initial={{ x: 50, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              style={{ position: 'relative', width: '85%', alignSelf: 'flex-end', zIndex: 2, borderTop: '4px solid #3B82F6' }}
            >
              <div style={{ width: '100%', height: '100px', background: 'var(--bg-secondary)', borderRadius: '0.5rem', marginBottom: '1rem' }}></div>
              <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>FinTech Dashboard</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>React, Node.js, PostgreSQL</p>
            </motion.div>

            <motion.div 
              className="service-card"
              initial={{ x: -50, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              style={{ position: 'relative', width: '85%', alignSelf: 'flex-start', zIndex: 3, borderTop: '4px solid #7C3AED', marginTop: '-3rem' }}
            >
              <div style={{ width: '100%', height: '100px', background: 'var(--bg-secondary)', borderRadius: '0.5rem', marginBottom: '1rem' }}></div>
              <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>University LMS Portal</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>AI Integrations, Video Streaming</p>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default AgencyShowcase;
