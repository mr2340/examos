import React from 'react';
import { motion } from 'framer-motion';

const LearnerCategories = () => {
  const categories = [
    "Software Engineering",
    "UI/UX Design",
    "Video Editing",
    "Digital Marketing",
    "Graphic Design",
    "AI & Prompt Engineering",
    "Academic Success (University)",
    "Product Management",
    "Cloud Architecture"
  ];

  return (
    <section className="eco-section" style={{ background: 'var(--eco-bg-surface)' }}>
      <div className="eco-container">
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Built for <span className="text-gradient">Every Learner</span></h2>
          <p style={{ fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', color: 'var(--eco-text-secondary)' }}>
            GHD Academy isn't just for programmers. Our ecosystem adapts to your specific career path or academic curriculum.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center', maxWidth: '900px', margin: '0 auto' }}>
          {categories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="glass-panel"
              style={{ 
                padding: '16px 32px', 
                borderRadius: '30px', 
                fontWeight: '500',
                cursor: 'default'
              }}
              whileHover={{ 
                scale: 1.05, 
                backgroundColor: 'rgba(124, 58, 237, 0.1)',
                borderColor: 'rgba(124, 58, 237, 0.3)'
              }}
            >
              {category}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LearnerCategories;
