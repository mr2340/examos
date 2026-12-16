import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, FileText, LayoutDashboard, Code, Sparkles } from 'lucide-react';

const AIEcosystemShowcase = () => {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    {
      id: 'tutor',
      icon: <MessageSquare size={24} />,
      title: "AI Tutor",
      headline: "Your personal, infinite-patience instructor.",
      desc: "Ask any question. The AI Tutor dynamically generates a micro-course, complete with step-by-step instructions and immediate knowledge checks. It adapts to your skill level in real-time.",
      codeSnippet: "{\n  \"course_title\": \"React Hooks Deep Dive\",\n  \"modules\": [\n    { \"title\": \"useEffect Secrets\", \"difficulty\": \"Advanced\" }\n  ]\n}",
      color: "#7C3AED"
    },
    {
      id: 'exam',
      icon: <FileText size={24} />,
      title: "AI Exam Coach",
      headline: "Turn raw notes into mastery.",
      desc: "Upload PDFs, lecture slides, or images of handwritten notes. The Exam Coach instantly analyzes the content, extracts key definitions, and generates interactive flashcards and mock quizzes.",
      codeSnippet: "Analyzing: 'lecture_04_thermodynamics.pdf'\nGenerating flashcards... [Complete]\nGenerating mock quiz... [Complete]\nReadiness Score: 85%",
      color: "#F59E0B"
    },
    {
      id: 'research',
      icon: <LayoutDashboard size={24} />,
      title: "Research Coach",
      headline: "Accelerate your academic projects.",
      desc: "Stuck on a thesis or capstone? The Research Coach helps you structure your abstract, locate credible literature vectors, and organize your chapters systematically.",
      codeSnippet: "Project Outline Generated:\n1. Introduction & Problem Statement\n2. Literature Review (Found 14 sources)\n3. Methodology (Quantitative)\n4. System Architecture",
      color: "#10B981"
    },
    {
      id: 'reviewer',
      icon: <Code size={24} />,
      title: "Project Reviewer",
      headline: "Enterprise-grade code reviews.",
      desc: "Submit your codebase or GitHub repo. The AI Project Reviewer scans for security vulnerabilities, architectural flaws, and provides line-by-line feedback just like a Senior Engineer.",
      codeSnippet: "> Scanning repository...\n[WARN] examCoachController.js:L94\nPotential DoS vulnerability detected in catch block retry loop.\nRecommendation: Abort on 400 status codes.",
      color: "#EF4444"
    }
  ];

  return (
    <section className="services-section" style={{ background: 'var(--bg-secondary)', padding: '6rem 0' }}>
      <div className="container">
        <div className="section-header">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="hero-badge"
            style={{ margin: '0 auto 1.5rem auto' }}
          >
            <Sparkles size={14} className="icon-orange" style={{ marginRight: '6px' }} />
            <span>Core Innovation</span>
          </motion.div>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            The AI Intelligence <span className="gradient-text">Layer</span>
          </motion.h2>
          <motion.p
            className="section-subtitle"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            We integrated advanced AI models directly into the learning experience to accelerate your growth.
          </motion.p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginTop: '3rem' }}>
          {/* Tabs Sidebar */}
          <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {tabs.map((tab, index) => (
              <div 
                key={tab.id}
                onClick={() => setActiveTab(index)}
                className="service-card"
                style={{ 
                  cursor: 'pointer', 
                  padding: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  border: activeTab === index ? `1px solid ${tab.color}` : '1px solid var(--border-color)',
                  background: activeTab === index ? `${tab.color}15` : 'var(--bg-surface)'
                }}
              >
                <div style={{ color: activeTab === index ? tab.color : 'var(--text-muted)' }}>
                  {tab.icon}
                </div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: activeTab === index ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {tab.title}
                </h3>
              </div>
            ))}
          </div>

          {/* Tab Content Display */}
          <div className="service-card" style={{ flex: '2 1 500px', padding: '0', overflow: 'hidden', position: 'relative', minHeight: '400px', display: 'flex' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                style={{ padding: '3rem', width: '100%', display: 'flex', flexDirection: 'column' }}
              >
                <h3 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                  {tabs[activeTab].headline}
                </h3>
                <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2rem', flexGrow: 1, lineHeight: '1.6' }}>
                  {tabs[activeTab].desc}
                </p>

                {/* Mock Code/Terminal Block */}
                <div style={{ 
                  background: '#0d1117', 
                  borderRadius: '0.5rem', 
                  padding: '1.5rem', 
                  border: '1px solid var(--border-color)', 
                  fontFamily: 'monospace', 
                  fontSize: '0.9rem', 
                  color: tabs[activeTab].color, 
                  whiteSpace: 'pre-wrap' 
                }}>
                  {tabs[activeTab].codeSnippet}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIEcosystemShowcase;
