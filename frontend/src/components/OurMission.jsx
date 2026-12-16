import { motion } from 'framer-motion';
import { WifiOff, ShieldAlert, Cpu } from 'lucide-react';

const OurMission = () => {
  return (
    <section className="services-section" style={{ background: 'var(--bg-secondary)', padding: '6rem 0' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '4rem', alignItems: 'flex-start' }}>
          
          {/* Narrative */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="section-header" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
              <div className="hero-badge" style={{ margin: '0 0 1.5rem 0' }}>
                <span className="badge-dot" />
                <span>Our Mission</span>
              </div>
              <h2 className="section-title" style={{ textAlign: 'left' }}>
                Empowering Africa's Next Generation of <span className="gradient-text">Builders.</span>
              </h2>
            </div>
            
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.8' }}>
              We started GHDcodes because we saw a massive gap. Traditional tech education is often disconnected from real-world engineering. Furthermore, African students face unique, localized challenges: expensive internet, limited access to Senior developer mentorship, and isolated learning environments.
            </p>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '0', lineHeight: '1.8' }}>
              We built this ecosystem to democratize access to elite AI intelligence and high-load engineering practices. We are not just an online course marketplace; we are an incubator for true builders.
            </p>
          </motion.div>

          {/* Challenge Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '2rem' }}>
            <motion.div 
              className="service-card" 
              style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', padding: '1.5rem' }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <div style={{ color: '#EF4444', background: '#EF444415', padding: '0.75rem', borderRadius: '0.5rem' }}>
                <WifiOff size={24} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: 'var(--text-primary)' }}>Data Constraints</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Heavy video courses drain data. Our AI tools provide text-first, offline-capable micro-learning.</p>
              </div>
            </motion.div>
            
            <motion.div 
              className="service-card" 
              style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', padding: '1.5rem' }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div style={{ color: '#F59E0B', background: '#F59E0B15', padding: '0.75rem', borderRadius: '0.5rem' }}>
                <ShieldAlert size={24} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: 'var(--text-primary)' }}>Mentorship Deficit</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Accessing Senior engineers is hard. Our AI Project Reviewer gives instant, enterprise-grade feedback.</p>
              </div>
            </motion.div>

            <motion.div 
              className="service-card" 
              style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', padding: '1.5rem' }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              <div style={{ color: '#10B981', background: '#10B98115', padding: '0.75rem', borderRadius: '0.5rem' }}>
                <Cpu size={24} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: 'var(--text-primary)' }}>AI Accessibility</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Advanced AI models are often paywalled globally. We integrate Gemini directly into the tuition framework.</p>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default OurMission;
