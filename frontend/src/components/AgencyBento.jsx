import React from 'react';
import { motion } from 'framer-motion';
import { Smartphone, Globe, Cpu, Palette, ArrowRight } from 'lucide-react';

const AgencyBento = () => {
  return (
    <section className="relative w-full py-32 bg-white dark:bg-[#030303] overflow-hidden">
      
      {/* Background gradients for agency section */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 dark:bg-blue-900/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/10 dark:bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <span className="text-blue-600 dark:text-blue-500 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
              GHD Agency Solutions
            </span>
            <h2 className="text-5xl md:text-6xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
              Elite Engineering.<br />
              <span className="font-serif italic text-blue-600 dark:text-blue-500">Shipped Daily.</span>
            </h2>
            <p className="text-lg text-zinc-500 dark:text-zinc-400 font-light leading-relaxed">
              We partner with visionary startups and enterprise organizations to architect robust, scalable digital products that dominate their markets.
            </p>
          </div>
          
          <button className="group flex items-center gap-3 px-8 py-4 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-medium text-sm tracking-widest uppercase hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all shrink-0">
            Book Consultation
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Bento Box Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 auto-rows-[250px]">
          
          {/* Card 1: Web Apps (Large) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group relative md:col-span-2 lg:col-span-2 row-span-2 rounded-[32px] p-8 md:p-10 overflow-hidden bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between hover:border-blue-500/50 transition-colors"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <Globe className="w-10 h-10 text-blue-600 dark:text-blue-500 mb-6" />
            <div className="relative z-10">
              <h3 className="text-3xl font-medium text-zinc-900 dark:text-white mb-4">Enterprise Web Applications</h3>
              <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-light">
                High-performance, scalable web platforms built with React, Next.js, and Node. From complex SaaS dashboards to high-conversion landing pages.
              </p>
            </div>
            {/* Abstract UI representation */}
            <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 shadow-2xl transform rotate-12 group-hover:rotate-6 transition-transform duration-500 flex flex-col p-4 gap-3">
              <div className="w-full h-8 bg-zinc-100 dark:bg-zinc-700 rounded-lg" />
              <div className="w-3/4 h-4 bg-zinc-100 dark:bg-zinc-700 rounded-full" />
              <div className="w-1/2 h-4 bg-zinc-100 dark:bg-zinc-700 rounded-full" />
            </div>
          </motion.div>

          {/* Card 2: AI Solutions (Medium) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="group relative md:col-span-1 lg:col-span-2 row-span-1 rounded-[32px] p-8 overflow-hidden bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-center hover:border-purple-500/50 transition-colors"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center gap-4 mb-4 relative z-10">
              <Cpu className="w-8 h-8 text-purple-600 dark:text-purple-500" />
              <h3 className="text-2xl font-medium text-zinc-900 dark:text-white">Custom AI Pipelines</h3>
            </div>
            <p className="text-zinc-500 dark:text-zinc-400 font-light relative z-10">
              Proprietary RAG systems, intelligent chatbots, and automated workflows powered by state-of-the-art LLMs.
            </p>
          </motion.div>

          {/* Card 3: Mobile (Small) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="group relative col-span-1 row-span-1 rounded-[32px] p-8 overflow-hidden bg-zinc-900 dark:bg-white border border-zinc-800 dark:border-zinc-200 flex flex-col justify-between"
          >
            <Smartphone className="w-8 h-8 text-white dark:text-zinc-900 mb-4" />
            <div>
              <h3 className="text-xl font-medium text-white dark:text-zinc-900 mb-2">Native Mobile</h3>
              <p className="text-zinc-400 dark:text-zinc-500 text-sm font-light">Cross-platform perfection on iOS & Android.</p>
            </div>
          </motion.div>

          {/* Card 4: UI/UX (Small) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="group relative col-span-1 row-span-1 rounded-[32px] p-8 overflow-hidden bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between hover:border-pink-500/50 transition-colors"
          >
            <Palette className="w-8 h-8 text-pink-600 dark:text-pink-500 mb-4" />
            <div>
              <h3 className="text-xl font-medium text-zinc-900 dark:text-white mb-2">UI/UX Design</h3>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm font-light">Pixel-perfect, brand-aligned interfaces.</p>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default AgencyBento;
