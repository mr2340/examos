import React from 'react';
import { motion } from 'framer-motion';
import { Star, Users, Briefcase, PlayCircle, Calendar } from 'lucide-react';

const ImpactSocialProof = () => {
  const stats = [
    { icon: <Users />, count: "10,000+", label: "Students Trained" },
    { icon: <Briefcase />, count: "150+", label: "Projects Delivered" },
    { icon: <PlayCircle />, count: "45+", label: "Courses Available" },
    { icon: <Calendar />, count: "30+", label: "Events Organized" }
  ];

  const testimonials = [
    {
      text: "The AI Tutor completely changed how I learn React. It generated specific examples for the bugs I was facing. Now I'm working as a frontend dev.",
      author: "David O.",
      role: "Software Engineer",
      type: "Academy"
    },
    {
      text: "GHD Agency built our university's entire student portal in record time. The architecture is flawless and handles our 5,000+ traffic perfectly.",
      author: "Dr. Sarah M.",
      role: "University Dean",
      type: "Agency"
    },
    {
      text: "I used the Exam Coach to pass my AWS certification. It extracted exactly what I needed from 300 pages of PDFs.",
      author: "Michael T.",
      role: "Cloud Architect",
      type: "Academy"
    }
  ];

  return (
    <section className="eco-section" style={{ background: 'var(--eco-bg-surface)' }}>
      <div className="eco-container">
        
        {/* Stats Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-around', gap: '32px', marginBottom: '80px' }}>
          {stats.map((stat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              style={{ textAlign: 'center' }}
            >
              <div style={{ color: 'var(--eco-primary)', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                {React.cloneElement(stat.icon, { size: 36 })}
              </div>
              <h3 style={{ fontSize: '2.5rem', margin: '0 0 8px 0', color: 'var(--eco-text-primary)' }}>{stat.count}</h3>
              <p style={{ margin: 0, color: 'var(--eco-text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem' }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Testimonials */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Trusted Across <span className="text-gradient">Africa</span></h2>
        </div>

        <div className="eco-grid-3">
          {testimonials.map((review, idx) => (
            <div key={idx} className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', gap: '4px', color: '#f59e0b', marginBottom: '16px' }}>
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
              </div>
              <p style={{ fontSize: '1rem', fontStyle: 'italic', marginBottom: '24px', flexGrow: 1, color: 'var(--eco-text-primary)' }}>
                "{review.text}"
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0' }}>{review.author}</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--eco-text-muted)' }}>{review.role}</p>
                </div>
                <span style={{ fontSize: '0.75rem', padding: '4px 8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
                  {review.type}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default ImpactSocialProof;
