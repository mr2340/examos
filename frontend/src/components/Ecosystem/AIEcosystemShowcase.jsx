import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, FileText, LayoutDashboard, Code, Sparkles } from 'lucide-react';

const AIEcosystemShowcase = () => {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    {
      id: 'tutor',
      icon: <MessageSquare size={20} />,
      title: "AI Tutor",
      headline: "Your personal, infinite-patience instructor.",
      desc: "Ask any question. The AI Tutor dynamically generates a micro-course, complete with step-by-step instructions and immediate knowledge checks. It adapts to your skill level in real-time.",
      codeSnippet: "// AI Response Example\n{\n  \"course_title\": \"React Hooks Deep Dive\",\n  \"modules\": [\n    { \"title\": \"useEffect Secrets\", \"difficulty\": \"Advanced\" }\n  ]\n}"
    },

    {
      id: 'research',
      icon: <LayoutDashboard size={20} />,
      title: "Research Coach",
      headline: "Accelerate your academic projects.",
      desc: "Stuck on a thesis or capstone? The Research Coach helps you structure your abstract, locate credible literature vectors, and organize your chapters systematically.",
      codeSnippet: "Project Outline Generated:\n1. Introduction & Problem Statement\n2. Literature Review (Found 14 sources)\n3. Methodology (Quantitative)\n4. System Architecture"
    },
    {
      id: 'reviewer',
      icon: <Code size={20} />,
      title: "Project Reviewer",
      headline: "Enterprise-grade code reviews.",
      desc: "Submit your codebase or GitHub repo. The AI Project Reviewer scans for security vulnerabilities, architectural flaws, and provides line-by-line feedback just like a Senior Engineer.",
      codeSnippet: "> Scanning repository...\n[WARN] authController.js:L94\nPotential DoS vulnerability detected in catch block retry loop.\nRecommendation: Abort on 400 status codes."
    }
  ];

  return (
    <section className="eco-section" style={{ background: 'var(--eco-bg)' }}>
      <div className="eco-container">
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <div className="eco-badge"><Sparkles size={16} style={{ marginRight: '6px' }}/> Core Innovation</div>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>The AI Intelligence <span className="text-gradient">Layer</span></h2>
          <p style={{ fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', color: 'var(--eco-text-secondary)' }}>
            We integrated Google's Gemini Flash engine directly into the learning experience.
          </p>
        </div>

        <div className="eco-grid-2">
          {/* Navigation Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {tabs.map((tab, index) => (
              <div 
                key={tab.id}
                onClick={() => setActiveTab(index)}
                className="glass-panel"
                style={{ 
                  padding: '20px', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '16px',
                  background: activeTab === index ? 'rgba(124, 58, 237, 0.15)' : 'rgba(255,255,255,0.02)',
                  borderColor: activeTab === index ? 'rgba(124, 58, 237, 0.4)' : 'var(--eco-border)'
                }}
              >
                <div style={{ color: activeTab === index ? 'var(--eco-primary)' : 'var(--eco-text-muted)' }}>
                  {tab.icon}
                </div>
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: activeTab === index ? '#fff' : 'var(--eco-text-secondary)' }}>
                  {tab.title}
                </h3>
              </div>
            ))}
          </div>

          {/* Dynamic Content Display */}
          <div className="glass-panel" style={{ height: '400px', position: 'relative', overflow: 'hidden' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                style={{ padding: '40px', height: '100%', display: 'flex', flexDirection: 'column' }}
              >
                <h3 style={{ fontSize: '1.8rem', marginBottom: '16px', color: 'var(--eco-text-primary)' }}>
                  {tabs[activeTab].headline}
                </h3>
                <p style={{ fontSize: '1.05rem', color: 'var(--eco-text-secondary)', marginBottom: '32px', flexGrow: 1 }}>
                  {tabs[activeTab].desc}
                </p>

                {/* Mock Code/Terminal Block */}
                <div style={{ background: '#000', borderRadius: '8px', padding: '16px', border: '1px solid var(--eco-border)', fontFamily: 'monospace', fontSize: '0.9rem', color: '#10b981', whiteSpace: 'pre-wrap' }}>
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
