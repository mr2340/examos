import { motion } from 'framer-motion';
import { Smartphone, Globe, Cloud, Layout, ShieldCheck, Zap } from 'lucide-react';

const services = [
  {
    icon: <Globe size={32} />,
    title: "AI Tutor",
    desc: "Personalized, on-demand micro-courses tailored exactly to your prompt and pace.",
    color: "#7C3AED"
  },
  {
    icon: <Smartphone size={32} />,
    title: "AI Exam Coach",
    desc: "Upload materials and get flashcards, study guides, and mock exams instantly.",
    color: "#F59E0B"
  },
  {
    icon: <Layout size={32} />,
    title: "AI Project Reviewer",
    desc: "Submit your code or design projects for deep AI-driven feedback and architecture reviews.",
    color: "#10B981"
  },
  {
    icon: <Cloud size={32} />,
    title: "Academic Success Tools",
    desc: "Tools designed specifically to help students organize, research, and excel academically.",
    color: "#3B82F6"
  },
  {
    icon: <ShieldCheck size={32} />,
    title: "Video Courses",
    desc: "Expert-led, high-quality video curriculum for software engineering, design, and marketing.",
    color: "#EF4444"
  },
  {
    icon: <Zap size={32} />,
    title: "GHD Agency",
    desc: "We build custom software, school portals, and enterprise platforms for modern businesses.",
    color: "#8B5CF6"
  }
];

const Services = () => {
  return (
    <section id="services" className="services-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">One Platform. <span className="gradient-text">Multiple Paths.</span></h2>
          <p className="section-subtitle">
            GHDcodes isn't just a learning platform. It's a complete ecosystem designed to take you from a curious beginner to a shipped product.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="service-card"
            >
              <div 
                className="service-icon-wrapper"
                style={{ background: `${service.color}15`, color: service.color }}
              >
                {service.icon}
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-desc">
                {service.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
