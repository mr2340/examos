import React from 'react';
import { motion } from 'framer-motion';
import { Plus, ShoppingCart, PlayCircle, GraduationCap, ArrowUpRight } from 'lucide-react';

const steps = [
  {
    id: "01",
    subtitle: "Discovery",
    title: 'Select a Course or Bundle',
    description: 'Explore our elite engineering curriculum. Choose a track that fits your career trajectory, add it to your cart, and proceed to our secure checkout system.',
    icon: Plus,
    linkText: 'Browse Courses',
    linkPage: 'courses',
    color: 'from-amber-400 to-amber-600',
    iconColor: 'text-amber-500'
  },
  {
    id: "02",
    subtitle: "Enrollment",
    title: 'Complete Payment',
    description: 'Flexible options for everyone. Pay using bank transfer, card, MoMo, Mpesa, or PayPal. After instant verification, your secure student portal is activated.',
    icon: ShoppingCart,
    linkText: 'Goto Profile',
    linkPage: 'dashboard',
    color: 'from-purple-500 to-purple-700',
    iconColor: 'text-purple-500'
  },
  {
    id: "03",
    subtitle: "Execution",
    title: 'Access the Curriculum',
    description: "Immerse yourself in active learning. Watch high-resolution lectures, download resources, and engage with our 24/7 AI tutor and senior engineering mentors.",
    icon: PlayCircle,
    color: 'from-emerald-400 to-emerald-600',
    iconColor: 'text-emerald-500'
  },
  {
    id: "04",
    subtitle: "Graduation",
    title: 'Earn a Certificate',
    description: "Upon rigorous completion of your track, you'll be minted a cryptographically verifiable digital certificate to prove your exact skillset to any global employer.",
    icon: GraduationCap,
    color: 'from-blue-400 to-blue-600',
    iconColor: 'text-blue-500'
  }
];

const HowItWorks = ({ navigateTo }) => {
  return (
    <section className="relative w-full py-32 bg-transparent">
      
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Minimalist Section Header */}
        <div className="flex flex-col items-center justify-center text-center mb-32">
          <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">
            Admissions Process
          </span>
          <h2 className="text-5xl md:text-6xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
            How It <span className="font-serif italic text-purple-600 dark:text-purple-400">Works</span>
          </h2>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
            A frictionless, streamlined pipeline taking you from course selection to certified software engineer.
          </p>
        </div>

        {/* Stacking Cards Container */}
        <div className="relative flex flex-col gap-8 pb-32">
          {steps.map((step, index) => {
            const zIndex = (index + 1) * 10;
            // Precise top offset calculation for the sleek wallet stacking effect
            const topOffset = `calc(8rem + ${index * 32}px)`; 
            const IconComponent = step.icon;
            
            return (
              <div 
                key={step.id}
                className="sticky w-full rounded-[48px] overflow-hidden transition-all duration-500 ease-out border backdrop-blur-xl bg-white/95 border-black/5 shadow-[0_-20px_60px_rgba(0,0,0,0.05)] dark:bg-[#09090b]/90 dark:border-white/5 dark:shadow-[0_-20px_60px_rgba(0,0,0,0.5)]"
                style={{ 
                  zIndex, 
                  top: topOffset,
                  marginBottom: index === steps.length - 1 ? 0 : '10rem'
                }}
              >
                <div className="px-8 py-12 md:px-16 md:py-20 w-full h-full">
                  
                  {/* Top Header Row */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 mb-16">
                    
                    <div className="flex items-start gap-8 md:gap-12">
                      <span className="text-7xl md:text-[120px] font-medium tracking-tighter text-zinc-200 dark:text-zinc-800 leading-[0.8] select-none">
                        {step.id}
                      </span>
                      <div className="pt-2 md:pt-6">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500 mb-3 block">
                          {step.subtitle}
                        </span>
                        <h3 className="text-3xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white">
                          {step.title}
                        </h3>
                      </div>
                    </div>
                    
                    {step.linkText && (
                      <button 
                        onClick={() => navigateTo && navigateTo(step.linkPage)}
                        className="group flex items-center gap-3 px-6 py-3 md:px-8 md:py-4 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-medium text-xs tracking-widest uppercase hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all shrink-0"
                      >
                        {step.linkText}
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    )}
                  </div>

                  {/* Body Content & Icon Showcase */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                    
                    {/* Description Text */}
                    <div className="lg:col-span-5 flex flex-col justify-center pt-4">
                      <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
                        {step.description}
                      </p>
                    </div>

                    {/* Majestic Icon Showcase */}
                    <div className="lg:col-span-7 flex justify-end">
                      <div className="relative w-full aspect-[21/9] md:aspect-[3/1] rounded-[32px] overflow-hidden bg-zinc-100 dark:bg-zinc-900/50 border border-zinc-200/50 dark:border-zinc-800/50 flex items-center justify-center group">
                        {/* Ambient Icon Glow */}
                        <div className={`absolute inset-0 bg-gradient-to-r ${step.color} opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-700`} />
                        
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0 }}
                          whileInView={{ scale: 1, opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className={`relative z-10 p-8 rounded-[24px] bg-white dark:bg-[#0a0a0a] shadow-2xl border border-zinc-200 dark:border-zinc-800 ${step.iconColor}`}
                        >
                          <IconComponent size={64} strokeWidth={1.5} />
                        </motion.div>
                        
                        <div className="absolute inset-0 border border-black/5 dark:border-white/5 rounded-[32px] pointer-events-none" />
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
