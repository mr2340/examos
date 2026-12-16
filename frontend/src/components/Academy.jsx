import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, Award, CheckCircle2, ShoppingCart, Loader2 } from 'lucide-react';
import apiService from '../services/api';
import { useCart } from '../context/CartContext.jsx';

const Academy = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchTopCourses = async () => {
      try {
        const data = await apiService.getCourses();
        // Take top 3 for the home page
        setCourses(data.slice(0, 3));
      } catch (err) {
        console.error('Failed to fetch academy courses');
      } finally {
        setLoading(false);
      }
    };
    fetchTopCourses();
  }, []);

  return (
    <section id="academy" className="academy-section">
      <div className="container">
        <div className="academy-grid">
          <div className="academy-info">
            <h2>
              Master the Craft at <span>GHD</span> Academy
            </h2>
            <p className="academy-info-desc">
              We don't just teach code; we breed high-performance engineers. Our curriculum is custom tailored to meet demanding global engineering standards while directly preparing you to leverage high-paying opportunities within the Nigerian and global tech ecosystem.
            </p>

            <div className="curriculum-list">
              {[
                { icon: <BookOpen size={24} />, title: "Industry-Ready Curriculum", desc: "Continuously updated to reflect state-of-the-art tech paradigms." },
                { icon: <Users size={24} />, title: "Collaborative Agile Sprinting", desc: "Build scalable production tools in real collaborative teams." },
                { icon: <Award size={24} />, title: "Direct Placement & Internships", desc: "Top tier graduates are streamlined for placement inside GHDcodes and partner global agencies." }
              ].map((item, i) => (
                <div key={i} className="curriculum-item">
                  <div className="curriculum-icon">
                    {item.icon}
                  </div>
                  <div className="curriculum-text">
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="courses-container">
            {loading ? (
              <div className="academy-loader">
                <Loader2 className="animate-spin" size={40} />
              </div>
            ) : (
              courses.map((course, i) => (
                <motion.div
                  key={course._id}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="course-card"
                >
                  <div className="course-header">
                    <div>
                      <h3 className="course-title">{course.title}</h3>
                      <div className="course-meta">
                        <span className="duration">{course.duration}</span>
                        <span>•</span>
                        <span>{course.category}</span>
                      </div>
                    </div>
                    <div className="course-price">₦{course.price?.toLocaleString()}</div>
                  </div>

                  <div className="course-features">
                    {course.features?.slice(0, 4).map((feature, idx) => (
                      <div key={idx} className="feature-item">
                        <CheckCircle2 className="feature-icon" size={16} />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <button 
                    className="btn btn-outline" 
                    style={{ width: '100%', borderColor: 'rgba(245, 158, 11, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onClick={() => addToCart(course)}
                  >
                    <ShoppingCart size={18} />
                    Add to Cart
                  </button>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Academy;
