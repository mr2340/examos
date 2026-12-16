import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const featureData = [
  {
    id: "01",
    subtitle: "Active Learning",
    title: "ExamOS",
    description: "Intelligent, automated exam setup, timed simulations, and real-time performance analytics designed to identify and eliminate knowledge gaps instantly.",
    images: [
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?q=80&w=800&auto=format&fit=crop"
    ]
  },
  {
    id: "02",
    subtitle: "Always On",
    title: "AI Tutor",
    description: "Your 24/7 multimodal personalized learning companion. Adapts directly to your uploaded notes to provide Socratic, step-by-step guidance.",
    images: [
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=800&auto=format&fit=crop"
    ]
  },
  {
    id: "03",
    subtitle: "Build & Deploy",
    title: "AI Project Coach",
    description: "Architectural guidance, critical milestone tracking, and expert tech stack consultation for builders aiming for production-grade software.",
    images: [
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800&auto=format&fit=crop"
    ]
  },
  {
    id: "04",
    subtitle: "Debug & Learn",
    title: "Assignment Helper",
    description: "Smart error breaking and contextual debugging hints. We explain the core concepts conceptually without simply handing out the answers.",
    images: [
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=800&auto=format&fit=crop"
    ]
  },
  {
    id: "05",
    subtitle: "Holistic Hub",
    title: "Smart Study Ecosystem",
    description: "Automated spaced-repetition flashcards, intelligent document summarization, and peer-to-peer collaboration matching for study groups.",
    images: [
      "https://images.unsplash.com/photo-1515378960530-7c0da6229674?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1531545514251-b159fe8c15bf?q=80&w=800&auto=format&fit=crop"
    ]
  }
];

const AIFeatures = () => {
  return (
    <section className="relative w-full py-32 bg-zinc-50 dark:bg-[#030303]">
      
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-purple-600/10 dark:bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Minimalist Section Header */}
        <div className="flex flex-col items-center justify-center text-center mb-32">
          <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">
            Intelligence Engine
          </span>
          <h2 className="text-5xl md:text-6xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
            The AI <span className="font-serif italic text-purple-600 dark:text-purple-400">Advantage</span>
          </h2>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
            A deeply integrated, context-aware suite of tools built to accelerate comprehension, eliminate friction, and scale your learning capabilities.
          </p>
        </div>

        {/* Stacking Cards Container */}
        <div className="relative flex flex-col gap-8 pb-32">
          {featureData.map((feature, index) => {
            const zIndex = (index + 1) * 10;
            // Precise top offset calculation for the sleek wallet stacking effect
            const topOffset = `calc(8rem + ${index * 32}px)`; 
            
            return (
              <div 
                key={feature.id}
                className="sticky w-full rounded-[48px] overflow-hidden transition-all duration-500 ease-out border backdrop-blur-xl bg-white/95 border-black/5 shadow-[0_-20px_60px_rgba(0,0,0,0.05)] dark:bg-[#09090b]/90 dark:border-white/5 dark:shadow-[0_-20px_60px_rgba(0,0,0,0.5)]"
                style={{ 
                  zIndex, 
                  top: topOffset,
                  marginBottom: index === featureData.length - 1 ? 0 : '10rem'
                }}
              >
                <div className="px-8 py-12 md:px-16 md:py-20 w-full h-full">
                  
                  {/* Top Header Row */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 mb-16">
                    
                    <div className="flex items-start gap-8 md:gap-12">
                      <span className="text-7xl md:text-[120px] font-medium tracking-tighter text-zinc-200 dark:text-zinc-800 leading-[0.8] select-none">
                        {feature.id}
                      </span>
                      <div className="pt-2 md:pt-6">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500 mb-3 block">
                          {feature.subtitle}
                        </span>
                        <h3 className="text-3xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white">
                          {feature.title}
                        </h3>
                      </div>
                    </div>
                    
                    <button className="group flex items-center gap-3 px-6 py-3 md:px-8 md:py-4 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-medium text-xs tracking-widest uppercase hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all shrink-0">
                      Explore Feature
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>

                  {/* Body Content & Media */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                    
                    {/* Description Text */}
                    <div className="lg:col-span-4 flex flex-col justify-start pt-4">
                      <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
                        {feature.description}
                      </p>
                    </div>

                    {/* Media Grid Showcase */}
                    <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                      <div className="group relative w-full aspect-[4/3] md:aspect-[3/4] rounded-[32px] overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50">
                        <img 
                          src={feature.images[0]} 
                          alt={`${feature.title} Interface 1`}
                          className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                        />
                        <div className="absolute inset-0 border border-black/5 dark:border-white/5 rounded-[32px] pointer-events-none" />
                      </div>
                      <div className="group relative w-full aspect-[4/3] md:aspect-[3/4] rounded-[32px] overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 md:mt-24">
                        <img 
                          src={feature.images[1]} 
                          alt={`${feature.title} Interface 2`}
                          className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                        />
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

export default AIFeatures;
