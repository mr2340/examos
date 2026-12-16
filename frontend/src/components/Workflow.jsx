import { motion } from 'framer-motion';
import { Search, Code2, Send } from 'lucide-react';

const steps = [
  {
    icon: <Search size={32} />,
    title: 'Consultation & Discovery',
    desc: 'We deep-dive into your requirements to architect the perfect technical roadmap for your vision.',
    color: 'var(--primary)'
  },
  {
    icon: <Code2 size={32} />,
    title: 'Rapid Engineering Sprints',
    desc: 'Our dedicated pods ship high-fidelity features every week with continuous integration and testing.',
    color: 'var(--secondary)'
  },
  {
    icon: <Send size={32} />,
    title: 'Global Scale Deployment',
    desc: 'We launch your product to the world with enterprise-grade stability and ongoing technical support.',
    color: 'var(--accent)'
  }
];

const Workflow = () => {
  return (
    <section className="workflow-section">
      <div className="container">
        <div className="section-header centered">
          <h2 className="section-title">How We <span className="gradient-text">Work</span></h2>
          <p className="section-subtitle">Our streamlined process ensures your product moves from concept to code in record time.</p>
        </div>

        <div className="workflow-steps">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className="workflow-step-card"
            >
              <div className="step-number">0{idx + 1}</div>
              <div className="step-icon" style={{ color: step.color }}>{step.icon}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Workflow;
