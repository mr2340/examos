import { motion } from 'framer-motion';
import { MessageSquare, Search, Rocket, HeartHandshake } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: <MessageSquare size={30} />,
    title: "Learn",
    desc: "Interact with our infinite-patience AI Tutors or watch structured video courses tailored to your pace.",
    color: "#7C3AED"
  },
  {
    number: '02',
    icon: <Search size={30} />,
    title: "Practice",
    desc: "Use the built-in coding sandbox or complete dynamic AI-generated quizzes to solidify your knowledge.",
    color: "#F59E0B"
  },
  {
    number: '03',
    icon: <Rocket size={30} />,
    title: "Get Reviewed",
    desc: "Submit your work to our AI Project Reviewer for instant, enterprise-grade architectural feedback.",
    color: "#10B981"
  },
  {
    number: '04',
    icon: <HeartHandshake size={30} />,
    title: "Build & Launch",
    desc: "Transition from theory to building real-world applications and launching your tech career.",
    color: "#3B82F6"
  }
];

const HowWeWork = () => {
  return (
    <section className="how-we-work-section">
      <div className="container">
        <div className="section-header">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="hero-badge"
            style={{ margin: '0 auto 1.5rem auto' }}
          >
            <span className="badge-dot" />
            <span>The Growth Engine</span>
          </motion.div>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            How it all <span className="gradient-text-alt">works</span>
          </motion.h2>
          <motion.p
            className="section-subtitle"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            A systematic, predictable pipeline from acquiring raw skills to launching professional engineering careers.
          </motion.p>
        </div>

        <div className="how-steps-grid">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              className="how-step-card"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -6 }}
            >
              <div className="how-step-top">
                <div
                  className="how-step-icon"
                  style={{ background: `${step.color}18`, color: step.color }}
                >
                  {step.icon}
                </div>
                <span className="how-step-number">{step.number}</span>
              </div>
              <h3 className="how-step-title">{step.title}</h3>
              <p className="how-step-desc">{step.desc}</p>
              <div className="how-step-line" style={{ background: `linear-gradient(90deg, ${step.color}, transparent)` }} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowWeWork;
