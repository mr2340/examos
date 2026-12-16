import React from 'react';
import { motion } from 'framer-motion';

const stats = [
  { label: 'Active Students', value: '12,000+' },
  { label: 'Countries Reached', value: '45+' },
  { label: 'Lines of Code Generated', value: '2.5M+' },
  { label: 'Enterprise Partners', value: '18' }
];

const GlobalFootprint = () => {
  return (
    <section className="relative w-full py-32 bg-[#030303] overflow-hidden text-white border-y border-zinc-900/50">
      
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[600px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="text-center mb-16">
          <span className="text-blue-500 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
            Global Scale
          </span>
          <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-white mb-6">
            Empowering Minds <span className="font-serif italic text-blue-500">Worldwide.</span>
          </h2>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
            From Silicon Valley startups to African universities, our AI ecosystem is actively accelerating education and engineering on a global scale.
          </p>
        </div>

        {/* Abstract Global Network Representation */}
        <div className="relative w-full h-[300px] md:h-[400px] rounded-[32px] overflow-hidden bg-black/50 border border-zinc-800 shadow-2xl mb-20 flex items-center justify-center">
          
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />
          
          <div className="relative w-full max-w-2xl aspect-[2/1]">
            <motion.div 
              animate={{ opacity: [0.2, 0.8, 0.2] }} 
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[30%] left-[20%] w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_20px_4px_rgba(59,130,246,0.5)]"
            />
            <motion.div 
              animate={{ opacity: [0.2, 0.8, 0.2] }} 
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute top-[60%] left-[40%] w-4 h-4 bg-purple-500 rounded-full shadow-[0_0_20px_4px_rgba(168,85,247,0.5)]"
            />
            <motion.div 
              animate={{ opacity: [0.2, 0.8, 0.2] }} 
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute top-[40%] left-[70%] w-2 h-2 bg-pink-500 rounded-full shadow-[0_0_20px_4px_rgba(236,72,153,0.5)]"
            />
            
            {/* Connecting SVG Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" viewBox="0 0 100 100" preserveAspectRatio="none">
              <motion.path 
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, ease: "easeInOut" }}
                d="M 20 30 Q 30 45 40 60" 
                fill="none" stroke="url(#gradient1)" strokeWidth="0.5" strokeDasharray="1 1"
              />
              <motion.path 
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, ease: "easeInOut", delay: 0.5 }}
                d="M 40 60 Q 55 50 70 40" 
                fill="none" stroke="url(#gradient2)" strokeWidth="0.5" strokeDasharray="1 1"
              />
              <defs>
                <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
                <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#030303] to-transparent pointer-events-none" />
        </div>

        {/* Floating Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-12">
          {stats.map((stat, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-light text-white mb-2">{stat.value}</div>
              <div className="text-sm uppercase tracking-widest text-zinc-500 font-semibold">{stat.label}</div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default GlobalFootprint;
