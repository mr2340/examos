import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Terminal, CheckSquare, Layers, Award, Rocket } from 'lucide-react';

const HowItWorksEcosystem = () => {
  const steps = [
    { icon: <BookOpen size={24} />, title: "Learn", desc: "Interact with AI Tutors or watch structured video courses." },
    { icon: <Terminal size={24} />, title: "Practice", desc: "Use the built-in coding sandbox or complete AI quizzes." },
    { icon: <CheckSquare size={24} />, title: "Get Reviewed", desc: "Submit your work to our AI Project Reviewer for instant feedback." },
    { icon: <Layers size={24} />, title: "Build Projects", desc: "Transition from theory to building real-world applications." },
    { icon: <Award size={24} />, title: "Earn Certificates", desc: "Prove your knowledge with verifiable GHD Academy credentials." },
    { icon: <Rocket size={24} />, title: "Launch Career", desc: "Get hired by our Agency pod or external tech companies." }
  ];

  return (
    <section className="eco-section" style={{ position: 'relative' }}>
      <div className="eco-container">
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>The GHD <span className="text-gradient-purple">Growth Engine</span></h2>
          <p style={{ fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', color: 'var(--eco-text-secondary)' }}>
            A systematic, predictable pipeline from acquiring raw skills to launching professional engineering careers.
          </p>
        </div>

        <div style={{ position: 'relative', maxWidth: '900px', margin: '0 auto' }}>
          {/* Vertical Line */}
          <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: 0, bottom: 0, width: '2px', background: 'var(--eco-border)' }}></div>
          
          {steps.map((step, index) => {
            const isEven = index % 2 === 0;
            return (
              <motion.div 
                key={index}
                initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                style={{ 
                  display: 'flex', 
                  justifyContent: isEven ? 'flex-start' : 'flex-end',
                  alignItems: 'center',
                  marginBottom: '40px',
                  width: '100%',
                  position: 'relative'
                }}
              >
                {/* Center Node */}
                <div style={{ 
                  position: 'absolute', 
                  left: '50%', 
                  transform: 'translate(-50%, 0)', 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '50%', 
                  background: 'var(--eco-bg-elevated)', 
                  border: '2px solid var(--eco-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--eco-primary)',
                  zIndex: 2
                }}>
                  {index + 1}
                </div>

                <div className="glass-panel" style={{ width: '45%', padding: '24px', textAlign: isEven ? 'right' : 'left' }}>
                  <div style={{ display: 'flex', flexDirection: isEven ? 'row-reverse' : 'row', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
                    <div style={{ padding: '10px', background: 'rgba(124, 58, 237, 0.1)', borderRadius: '10px', color: '#c4b5fd' }}>
                      {step.icon}
                    </div>
                    <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{step.title}</h3>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.95rem' }}>{step.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksEcosystem;
