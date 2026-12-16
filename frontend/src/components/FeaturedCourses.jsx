import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Star, Users, ShoppingCart, Loader2, ArrowRight } from 'lucide-react';
import apiService from '../services/api';
import { useCart } from '../context/CartContext.jsx';

const FeaturedCourses = ({ navigateTo }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await apiService.getCourses();
        // Featured usually means a subset or specific property, 
        // but here we'll take top 3 for the home page.
        setCourses(data.slice(0, 3));
      } catch (err) {
        console.error('Failed to fetch featured courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <section className="featured-courses-section">
      <div className="container">
        <div className="section-header centered">
          <h2 className="section-title">Built for <span className="gradient-text">Every Learner</span></h2>
          <p className="section-subtitle">GHD Academy isn't just for programmers. Explore paths in UI/UX, Marketing, and Academic Success.</p>
          <button className="see-all-link-premium" onClick={() => navigateTo('courses')}>
            SEE ALL <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="loader-container">
            <Loader2 className="animate-spin" size={40} />
          </div>
        ) : (
          <div className="courses-grid-premium">
            {courses.map((course) => (
              <motion.div 
                key={course._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="course-card-premium"
              >
                {/* Image Section */}
                <div className="card-image-container">
                  <img src={course.image} alt={course.title} className="course-cover" />
                  <div className="play-overlay-center">
                    <div className="play-icon-circle">
                      <Play size={24} fill="currentColor" />
                    </div>
                  </div>
                  
                  {/* Badges */}
                  <div className="badge-rating-top">
                    <Star size={12} fill="#10b981" color="#10b981" />
                    <span>4.7</span>
                  </div>
                  <button className="badge-wishlist-top">
                    <Star size={16} />
                  </button>
                </div>

                {/* Body Section */}
                <div className="card-body-premium">
                  <h3 className="course-card-title">{course.title}</h3>
                  
                  <div className="course-card-meta-row">
                    <span className="category-pill">{course.category}</span>
                    <div className="student-count">
                      <Users size={14} />
                      <span>1.2k Students</span>
                    </div>
                  </div>

                  <a href="#courses" className="instructor-name-link">
                    By {course.instructor || 'GHD Lead Instructor'}
                  </a>
                </div>

                {/* Footer Section */}
                <div className="card-footer-premium">
                  <div className="price-stack">
                    <span className="old-price-sm">₦{(course.price * 1.5).toLocaleString()}</span>
                    <span className="current-price-lg">₦{course.price?.toLocaleString()}</span>
                  </div>
                  <button 
                    className="btn-add-cart-outline-sm"
                    onClick={() => addToCart(course)}
                  >
                    <ShoppingCart size={16} />
                    Add to cart
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedCourses;
