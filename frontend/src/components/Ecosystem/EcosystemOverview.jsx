import React from 'react';
import { motion } from 'framer-motion';
import { Bot, FileText, CheckCircle, GraduationCap, PlayCircle, Code2 } from 'lucide-react';

const EcosystemOverview = () => {
  const paths = [
    {
      icon: <Bot size={32} color="#7c3aed" />,
      title: "AI Tutor",
      desc: "Personalized, on-demand micro-courses tailored exactly to your prompt and pace."
    },
    {
      icon: <FileText size={32} color="#0ea5e9" />,
      title: "AI Exam Coach",
      desc: "Upload materials and get flashcards, study guides, and mock exams instantly."
    },
    {
      icon: <CheckCircle size={32} color="#f43f5e" />,
      title: "AI Project Reviewer",
      desc: "Submit your code or design projects for deep AI-driven feedback and architecture reviews."
    },
    {
      icon: <GraduationCap size={32} color="#10b981" />,
      title: "Academic Success",
      desc: "Tools designed specifically to help students organize, research, and excel academically."
    },
    {
      icon: <PlayCircle size={32} color="#f59e0b" />,
      title: "Video Courses",
      desc: "Expert-led, high-quality video curriculum for software engineering, design, and marketing."
    },
    {
      icon: <Code2 size={32} color="#8b5cf6" />,
      title: "GHD Agency",
      desc: "We build custom software, school portals, and enterprise platforms for modern businesses."
    }
  ];

  return (
    <section className="eco-section" style={{ background: 'var(--eco-bg-surface)' }}>
      <div className="eco-container">
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>One Platform. <span className="text-gradient">Multiple Growth Paths.</span></h2>
          <p style={{ fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', color: 'var(--eco-text-secondary)' }}>
            GHDcodes isn't just a learning platform. It's a complete ecosystem designed to take you from a curious beginner to a shipped product.
          </p>
        </div>

        <div className="eco-grid-3">
          {paths.map((path, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="glass-panel"
              style={{ padding: '32px' }}
            >
              <div style={{ background: 'rgba(255,255,255,0.05)', display: 'inline-flex', padding: '12px', borderRadius: '12px', marginBottom: '20px' }}>
                {path.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>{path.title}</h3>
              <p style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{path.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EcosystemOverview;
