import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

const testimonials = [
  {
    text: "The AI Tutor completely changed how I learn React. It generated specific examples for the bugs I was facing. Now I'm working as a frontend dev.",
    author: "David O.",
    role: "Software Engineer",
    initials: "DO"
  },
  {
    text: "GHD Agency built our university's entire student portal in record time. The architecture is flawless and handles our 5,000+ traffic perfectly.",
    author: "Dr. Sarah M.",
    role: "University Dean",
    initials: "SM"
  },
  {
    text: "I used the Exam Coach to pass my AWS certification. It extracted exactly what I needed from 300 pages of PDFs.",
    author: "Michael T.",
    role: "Cloud Architect",
    initials: "MT"
  }
];

const Testimonials = () => {
  return (
    <section className="testimonials-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Wall of <span className="gradient-text">Success.</span></h2>
          <p className="section-subtitle">Hear from the students and companies we've empowered.</p>
        </div>
        
        <div className="testimonials-grid">
          {testimonials.map((t, idx) => (
            <motion.div 
              key={idx}
              className="testimonial-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
            >
              <Quote className="quote-icon" size={40} />
              <p className="testimonial-text">"{t.text}"</p>
              <div className="testimonial-author">
                <div className="author-avatar">{t.initials}</div>
                <div className="author-info">
                  <h4>{t.author}</h4>
                  <p>{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
