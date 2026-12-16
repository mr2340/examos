import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Building2, Globe2, ShieldCheck, Zap, Code2, Server, Key } from 'lucide-react';
import { Link } from 'react-router-dom';

const offerings = [
  {
    id: "01",
    subtitle: "End-to-End Engineering",
    title: "Dedicated Delivery Pods",
    description: "We don't just augment your team; we deploy autonomous, cross-functional engineering pods that take full ownership of product delivery. From architecture to production.",
    metrics: ["Full-Stack Engineering", "DevOps & CI/CD", "Product Design"],
    icon: <Zap className="w-6 h-6 text-amber-500" />
  },
  {
    id: "02",
    subtitle: "Enterprise Grade",
    title: "Zero-Compromise Security",
    description: "Security is not an afterthought. Every line of code, infrastructure configuration, and API endpoint is built to financial-grade standards with proactive vulnerability management.",
    metrics: ["Penetration Testing", "Compliance Ready", "Encryption in Transit"],
    icon: <ShieldCheck className="w-6 h-6 text-amber-500" />
  },
  {
    id: "03",
    subtitle: "Infinite Scale",
    title: "Global Scale Ready",
    description: "Whether deploying to AWS, Google Cloud, or Vercel, we architect distributed systems designed to handle immense throughput, global traffic routing, and elastic scaling from day one.",
    metrics: ["Microservices", "Edge Computing", "Database Sharding"],
    icon: <Globe2 className="w-6 h-6 text-amber-500" />
  }
];

const PartnerPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#030303] text-zinc-900 dark:text-white font-sans selection:bg-amber-500/30 pt-24 pb-32">
      
      {/* Ambient Glow */}
      <div className="fixed top-0 right-0 w-[800px] h-[600px] bg-amber-600/5 blur-[150px] rounded-full pointer-events-none z-0" />
      
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Navigation */}
        <Link to="/about" className="group inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-bold mb-20 transition-colors text-xs uppercase tracking-widest">
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back
        </Link>

        {/* Minimal Hero Section */}
        <div className="mb-32 max-w-4xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="text-amber-600 dark:text-amber-500 font-bold uppercase tracking-[0.2em] text-xs mb-8 flex items-center gap-3">
              <Building2 size={16} /> Enterprise Partnerships
            </span>
            <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-zinc-900 dark:text-white mb-8 leading-tight">
              Build The <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600 dark:from-amber-400 dark:to-orange-600">Future.</span>
            </h1>
            <p className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 font-light leading-relaxed mb-12">
              GHD Agency partners with global enterprises to architect scalable digital infrastructure, high-throughput APIs, and mission-critical applications.
            </p>
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
              className="group inline-flex items-center gap-3 px-8 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full text-sm font-bold tracking-wide hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-lg shadow-amber-900/5"
            >
              Schedule Consultation 
              <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </motion.div>
        </div>

        {/* Clean Grid Layout instead of Sticky Stacking */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32">
          {offerings.map((feature, index) => (
            <motion.div 
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="p-10 rounded-[32px] bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-none hover:-translate-y-2 transition-transform duration-300"
            >
              <div className="flex justify-between items-start mb-12">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                  {feature.icon}
                </div>
                <span className="text-4xl font-light text-zinc-200 dark:text-zinc-800">{feature.id}</span>
              </div>
              
              <h3 className="text-2xl font-semibold text-zinc-900 dark:text-white mb-4">
                {feature.title}
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed font-light mb-8">
                {feature.description}
              </p>
              
              <div className="space-y-3">
                {feature.metrics.map((metric, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{metric}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default PartnerPage;
