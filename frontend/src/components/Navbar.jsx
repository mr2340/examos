import { useState, useEffect, useRef } from 'react';
import { 
  Menu, X, Code2, ChevronDown, User, LogIn, 
  GraduationCap, ShoppingCart, Sun, Moon,
  FolderCode, Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const Navbar = ({ currentPage, navigateTo }) => {
  const { user, logout } = useAuth();
  const { cartItems, setIsCartOpen } = useCart();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredGroup, setHoveredGroup] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, page) => {
    if (e) e.preventDefault();
    if (navigateTo) {
      navigateTo(page);
    } else {
      window.dispatchEvent(new CustomEvent('navigatePage', { detail: page }));
    }
    setIsOpen(false);
    setHoveredGroup(null);
  };

  const academyLinks = [
    { name: 'Course Catalog', page: 'courses', icon: <GraduationCap size={16} /> },
    { name: 'Academy Sign In', page: 'login', icon: <LogIn size={16} /> },
    { name: 'Register Now', page: 'signup', icon: <User size={16} /> },
  ];

  const agencyLinks = [
    { name: 'Shipped Projects', page: 'projects', icon: <FolderCode size={16} /> },
    { name: 'Services & Reviews', page: 'services', icon: <Star size={16} /> },
  ];

  const handleMouseEnter = (id) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoveredGroup(id);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setHoveredGroup(null);
    }, 300);
  };

  const NavGroup = ({ id, label, items }) => (
    <div 
      className="nav-group-wrapper"
      onMouseEnter={() => handleMouseEnter(id)}
      onMouseLeave={handleMouseLeave}
    >
      <button className={`nav-link-trigger ${hoveredGroup === id ? 'active' : ''}`}>
        {label}
        <ChevronDown size={14} className={`dropdown-chevron ${hoveredGroup === id ? 'rotated' : ''}`} />
      </button>

      <AnimatePresence>
        {hoveredGroup === id && (
          <>
            {/* Invisible bridge to prevent mouseleave between trigger and card */}
            <div className="nav-dropdown-bridge" />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
              className="nav-dropdown-card"
            >
              <div className="dropdown-items-list">
                {items.map((item) => (
                  <button
                    key={item.page}
                    className="dropdown-list-item"
                    onClick={() => handleNavClick(null, item.page)}
                  >
                    <span className="item-icon-box">{item.icon}</span>
                    <div className="item-content">
                      <span className="item-text">{item.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="navbar-inner">
          <a 
            href="#home" 
            className="nav-brand"
            onClick={(e) => handleNavClick(e, 'home')}
          >
            <div className="nav-logo-icon overflow-visible flex items-center justify-center w-12 h-12">
              {theme === 'dark' ? (
                  <Code2 size={32} />
              ) : (
                  <img src="/ligth-mode-icon.png" alt="GHD Logo" className="w-12 h-12 object-contain" />
              )}
            </div>
          </a>

          <div className="nav-center-pillar">
            <a
              href="#home"
              className={`nav-link-trigger ${currentPage === 'home' ? 'active' : ''}`}
              onClick={(e) => handleNavClick(e, 'home')}
            >
              Home
            </a>

            <NavGroup id="academy" label="Academy" items={academyLinks} />
            <NavGroup id="agency" label="Agency" items={agencyLinks} />

            <a
              href="#about"
              className={`nav-link-trigger ${currentPage === 'about' ? 'active' : ''}`}
              onClick={(e) => handleNavClick(e, 'about')}
            >
              About Us
            </a>
          </div>

          <div className="nav-utility-cluster">
            <button 
              className="util-icon-btn theme-toggle"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button 
              className="util-icon-btn cart-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label="View Cart"
            >
              <ShoppingCart size={20} />
              {cartItems.length > 0 && (
                <span className="cart-pill-badge">
                  {cartItems.length}
                </span>
              )}
            </button>

            <button 
              className="btn btn-primary nav-pill-cta"
              onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
            >
              Consult Us
            </button>

            <button 
              className="mobile-menu-trigger"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mobile-drawer"
          >
             <div className="mobile-drawer-inner">
                <button className="mobile-drawer-link" onClick={() => handleNavClick(null, 'home')}>Home</button>
                <div className="mobile-drawer-group">
                   <span className="mobile-group-label">Academy</span>
                   {academyLinks.map(link => (
                     <button key={link.page} className="mobile-drawer-sublink" onClick={() => handleNavClick(null, link.page)}>
                       {link.icon} {link.name}
                     </button>
                   ))}
                </div>
                <div className="mobile-drawer-group">
                   <span className="mobile-group-label">Agency</span>
                   {agencyLinks.map(link => (
                     <button key={link.page} className="mobile-drawer-sublink" onClick={() => handleNavClick(null, link.page)}>
                       {link.icon} {link.name}
                     </button>
                   ))}
                </div>
                <button className="mobile-drawer-link" onClick={() => handleNavClick(null, 'about')}>About Us</button>
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}>
                  Consult Us
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
