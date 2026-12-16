import { motion } from 'framer-motion';
import { Rocket, Users, ShieldCheck, Zap } from 'lucide-react';

const stats = [
  {
    icon: <Rocket size={24} />,
    value: '10,000+',
    label: 'Students Trained',
    desc: 'Mastering AI & Software Engineering.'
  },
  {
    icon: <Users size={24} />,
    value: '150+',
    label: 'Projects Delivered',
    desc: 'From SaaS to School Management.'
  },
  {
    icon: <ShieldCheck size={24} />,
    value: '45+',
    label: 'Courses Available',
    desc: 'Across Tech, Design & Academics.'
  },
  {
    icon: <Zap size={24} />,
    value: '30+',
    label: 'Events Organized',
    desc: 'Building Africa\'s Tech Community.'
  }
];

const TrustStats = () => {
  return (
    <section className="trust-stats-section">
      <div className="container">
        <div className="stats-grid">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="stat-card"
            >
              <div className="stat-icon-wrap">{stat.icon}</div>
              <div className="stat-info">
                <h3 className="stat-number">{stat.value}</h3>
                <h4 className="stat-label">{stat.label}</h4>
                <p className="stat-sub">{stat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustStats;
