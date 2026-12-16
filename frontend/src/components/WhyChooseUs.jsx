import { motion } from 'framer-motion';
import { Heart, Trophy, Clock, ThumbsUp, Code2, Headphones } from 'lucide-react';

const reasons = [
  {
    icon: <Trophy size={28} />,
    title: "We actually deliver",
    desc: "No ghost contractors here. We ship real, working products on time — and we stand behind every line of code we write.",
    color: "#F59E0B"
  },
  {
    icon: <Code2 size={28} />,
    title: "Real engineers, not templates",
    desc: "Everything we build is custom. No copy-paste themes or generic builders. Your product gets built from scratch, your way.",
    color: "#7C3AED"
  },
  {
    icon: <Heart size={28} />,
    title: "We genuinely care",
    desc: "Whether you're a startup or a big company, we treat your project like it's ours. Your win is our win — simple as that.",
    color: "#EF4444"
  },
  {
    icon: <Clock size={28} />,
    title: "Fast without cutting corners",
    desc: "We move fast but we don't rush. Our process is tight and efficient so you get quality work without waiting forever.",
    color: "#10B981"
  },
  {
    icon: <ThumbsUp size={28} />,
    title: "Students who actually get jobs",
    desc: "Our academy grads don't just get certificates — they get hired. We teach real skills, not just theory you'll forget.",
    color: "#3B82F6"
  },
  {
    icon: <Headphones size={28} />,
    title: "We're always reachable",
    desc: "Have a question? Something feels off? Just ping us. We respond fast and keep you in the loop at every step.",
    color: "#8B5CF6"
  }
];

const WhyChooseUs = () => {
  return (
    <section className="why-choose-section">
      <div className="why-choose-bg-glow" />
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
            <span>Why people pick us</span>
          </motion.div>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Honestly, here's what makes us <span className="gradient-text">different</span>
          </motion.h2>
          <motion.p
            className="section-subtitle"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            We're not going to throw buzzwords at you. Here's the real stuff that sets GHDcodes apart.
          </motion.p>
        </div>

        <div className="why-grid">
          {reasons.map((reason, idx) => (
            <motion.div
              key={idx}
              className="why-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              whileHover={{ y: -6 }}
            >
              <div
                className="why-card-icon"
                style={{ background: `${reason.color}18`, color: reason.color }}
              >
                {reason.icon}
              </div>
              <div className="why-card-glow" style={{ background: `${reason.color}08` }} />
              <h3 className="why-card-title">{reason.title}</h3>
              <p className="why-card-desc">{reason.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
