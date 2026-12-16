import { motion } from 'framer-motion';
import { Plus, ShoppingCart, PlayCircle, GraduationCap } from 'lucide-react';

const steps = [
  {
    icon: <Plus size={32} />,
    title: 'Select a Course or Course Bundle.',
    text: 'Choose a course or bundle that fits your needs, add it to your cart, and proceed to checkout.',
    linkText: 'Browse Courses',
    linkPage: 'courses',
    color: '#F59E0B' // Amber
  },
  {
    icon: <ShoppingCart size={32} />,
    title: 'Complete Payment',
    text: 'Pay using bank transfer, card, MoMo, Mpesa, or PayPal. After confirmation, access your course via your profile.',
    linkText: 'Goto Profile',
    linkPage: 'dashboard',
    color: '#7C3AED' // Purple
  },
  {
    icon: <PlayCircle size={32} />,
    title: 'Access Course',
    text: "Download or watch video lessons on the site. If you face any challenges, we're here to support you.",
    color: '#10B981' // Green
  },
  {
    icon: <GraduationCap size={32} />,
    title: 'Earn a Certificate',
    text: "Upon course completion, you'll receive a certificate to prove and showcase your new skill.",
    color: '#3B82F6' // Blue
  }
];

const HowItWorksProcess = () => {
  const navigateTo = (page) => {
    window.dispatchEvent(new CustomEvent('navigatePage', { detail: page }));
  };

  return (
    <section className="how-it-works-process-section" style={{ marginTop: '4rem' }}>
      <div className="section-header centered">
        <h2 className="section-title">How It <span className="gradient-text">Works</span></h2>
        <p className="section-subtitle">A streamlined process from course selection to successful completion.</p>
      </div>

      <div className="how-it-works-grid" style={{ marginTop: '3rem' }}>
        {steps.map((step, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            className="service-card"
          >
            <div 
              className="service-icon-wrapper"
              style={{ background: `${step.color}15`, color: step.color }}
            >
              {step.icon}
            </div>
            <h3 className="service-title" style={{ fontSize: '1.25rem' }}>{step.title}</h3>
            <p className="service-desc" style={{ fontSize: '0.9rem' }}>{step.text}</p>
            {step.linkText && (
              <button 
                className="step-card-link"
                style={{ color: step.color, marginTop: '1rem', fontWeight: 700 }}
                onClick={() => navigateTo(step.linkPage)}
              >
                {step.linkText}
              </button>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default HowItWorksProcess;
