import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import heroImage from '../assets/hero.jpg';

const Hero = () => {
  return (
    <section className="hero relative overflow-hidden pt-28 lg:pt-32">
      {/* Background glowing effects */}
      <div className="hero-bg-glow-1 absolute" />
      <div className="hero-bg-glow-2 absolute" />

      {/* Spline 3D Background (Removed due to 403 Access Denied Error) */}
      {/* 
      <div className="absolute inset-0 w-full h-full pointer-events-auto z-0 opacity-80 mix-blend-screen">
        <iframe 
          src="https://my.spline.design/nexbotrobotcharacterconcept-9b939eeb5cc24a2ef6de21ccb5de8a8c/" 
          frameBorder="0" 
          width="100%" 
          height="100%" 
          style={{ width: '100%', height: '100%' }}
        ></iframe>
      </div>
      */}

      <div className="container relative z-10 pointer-events-none">
        <div className="hero-content">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            // className="hero-badge"
          >
            {/* <span className="badge-dot" /> */}
            {/* <span>GHDcodes v2.0 is Live</span> */}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="hero-title"
          >
            <span className="gradient-text">Innovative Software</span> & <br />AI-Powered <span className="gradient-text-alt">Learning.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hero-desc"
          >
            GHD Technologies focuses on building modern software solutions, empowering learning through AI, and helping businesses grow in the digital era.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="hero-cta pointer-events-auto"
          >
            <button
              className="btn btn-blue"
              onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'dashboard' }))}
            >
              Explore GHD Learn
              <ArrowRight size={18} />
            </button>
            <button
              className="btn btn-outline"
              style={{ marginLeft: '12px' }}
              onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
            >
              GHD Agency Solutions
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="hero-visual"
          >
            <div className="hero-visual-inner">
              <img
                src={heroImage}
                alt="GHDcodes Engineering Excellence"
                className="hero-main-visual"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div className="visual-overlay-glow" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
