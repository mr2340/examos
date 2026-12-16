import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Globe, Shield, Code2, Users, Target, Zap, Building2, MapPin, GraduationCap, Briefcase } from 'lucide-react';

const coreValues = [
  {
    id: "01",
    subtitle: "Engineering Excellence",
    title: "High Standards",
    description: "We architect clean, scalable, and rigorously tested systems. We reject technical debt and prioritize maintainability, ensuring that our infrastructure can support exponential growth.",
    images: [
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=800&auto=format&fit=crop"
    ]
  },
  {
    id: "02",
    subtitle: "Agile Execution",
    title: "Rapid Prototyping",
    description: "Time to market is critical. We deploy production-ready applications with unprecedented speed, transforming complex business requirements into tangible digital products.",
    images: [
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800&auto=format&fit=crop"
    ]
  },
  {
    id: "03",
    subtitle: "Human Capital",
    title: "Elite Talent",
    description: "Beyond writing syntax, we cultivate strategic problem-solvers. Our academy bridges the gap between raw potential and enterprise-grade software engineering capabilities.",
    images: [
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=800&auto=format&fit=crop"
    ]
  }
];

const teamMembers = [
  {
    name: 'Engr. Gideon H. D.',
    role: 'Founder & Lead Software Architect',
    bio: 'Oversees technical strategy and core system architecture. Drives the vision for high-performance software delivery.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop'
  },
  {
    name: 'Sarah Adebayo',
    role: 'Head of Academy Admissions',
    bio: 'Directs student onboarding and curriculum alignment, bridging the gap between education and global career placement.',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop'
  },
  {
    name: 'David O. N.',
    role: 'Lead UI/UX Designer',
    bio: 'Translates complex operational requirements into intuitive, accessibility-compliant user interfaces.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop'
  }
];

const timeline = [
  { year: '2020', title: 'The Genesis', desc: 'GHDcodes was established with a singular vision to elevate African software engineering standards.' },
  { year: '2022', title: 'Enterprise Expansion', desc: 'Scaled our agency operations, successfully deploying robust backend solutions for fintech and health tech.' },
  { year: '2024', title: 'AI Integration', desc: 'Pioneered GHD Learn, merging AI tutoring with rigorous human-led code reviews to revolutionize ed-tech.' },
  { year: '2026', title: 'Global Reach', desc: 'Expanded our consulting footprint, managing remote engineering pods for global corporations.' }
];

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#030303] text-zinc-900 dark:text-white selection:bg-purple-500 selection:text-white pt-24">
      {/* Background Glows matching the landing page */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-purple-600/10 dark:bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Minimalist Corporate Hero */}
        <div className="flex flex-col items-center justify-center text-center mb-32 pt-12">
          <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">
            Corporate Overview
          </span>
          <h1 className="text-5xl md:text-7xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
            Architecting The <span className="font-serif italic text-purple-600 dark:text-purple-400">Future</span>
          </h1>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-3xl mx-auto font-light leading-relaxed">
            GHD Technologies operates a dual-engine model. We deploy high-fidelity digital infrastructure for enterprises while concurrently cultivating the next generation of elite software architects.
          </p>
          <div className="mt-10 flex gap-4">
             <button 
                onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'partner' }))}
                className="px-8 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity"
              >
               Partner With Us
             </button>
             <button 
                onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'manifesto' }))}
                className="px-8 py-3 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
              >
               Read Our Manifesto
             </button>
          </div>
        </div>

        {/* Global Impact Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-32 border-y border-zinc-200 dark:border-zinc-800/50 py-16">
           <div className="flex flex-col items-center text-center">
              <span className="text-4xl md:text-5xl font-medium text-zinc-900 dark:text-white mb-2">150+</span>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Systems Deployed</span>
           </div>
           <div className="flex flex-col items-center text-center">
              <span className="text-4xl md:text-5xl font-medium text-zinc-900 dark:text-white mb-2">99.9%</span>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Uptime SLA</span>
           </div>
           <div className="flex flex-col items-center text-center">
              <span className="text-4xl md:text-5xl font-medium text-zinc-900 dark:text-white mb-2">3.5k</span>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Graduates</span>
           </div>
           <div className="flex flex-col items-center text-center">
              <span className="text-4xl md:text-5xl font-medium text-zinc-900 dark:text-white mb-2">24/7</span>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Active Telemetry</span>
           </div>
        </div>

        {/* Trusted By & Partners */}
        <div className="mb-32">
          <div className="flex flex-col items-center justify-center text-center mb-12">
            <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">
              Our Network
            </span>
            <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-zinc-900 dark:text-white mb-4">
              Trusted By & <span className="font-serif italic text-purple-600 dark:text-purple-400">Partners</span>
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
              We collaborate with industry leaders, innovative startups, and global institutions to deliver uncompromising technological excellence.
            </p>
          </div>
          
          {/* Animated Marquee Rows */}
          <div className="relative w-full overflow-hidden flex flex-col gap-6 mask-image-fade">
            <style>{`
              .mask-image-fade {
                -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
                mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
              }
              .marquee-track-left {
                display: flex;
                width: max-content;
                animation: marqueeLeft 30s linear infinite;
              }
              .marquee-track-right {
                display: flex;
                width: max-content;
                animation: marqueeRight 30s linear infinite;
              }
              @keyframes marqueeLeft {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              @keyframes marqueeRight {
                0% { transform: translateX(-50%); }
                100% { transform: translateX(0); }
              }
            `}</style>
            
            {/* Row 1 - Moving Left */}
            <div className="marquee-track-left gap-6">
              {[
                { name: "Stripe", domain: "stripe.com" },
                { name: "Vercel", domain: "vercel.com" },
                { name: "AWS", domain: "aws.amazon.com" },
                { name: "Paystack", domain: "paystack.com" },
                { name: "Meta", domain: "meta.com" },
                { name: "Google", domain: "google.com" },
                // Duplicated for seamless infinite loop
                { name: "Stripe", domain: "stripe.com" },
                { name: "Vercel", domain: "vercel.com" },
                { name: "AWS", domain: "aws.amazon.com" },
                { name: "Paystack", domain: "paystack.com" },
                { name: "Meta", domain: "meta.com" },
                { name: "Google", domain: "google.com" },
              ].map((partner, idx) => (
                <div key={`r1-${idx}`} className="flex items-center gap-3 justify-center p-6 w-56 h-24 bg-zinc-100 dark:bg-white/5 rounded-2xl border border-zinc-200 dark:border-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 transition-colors opacity-60 hover:opacity-100 grayscale hover:grayscale-0">
                  <img src={`https://www.google.com/s2/favicons?domain=${partner.domain}&sz=128`} alt={`${partner.name} logo`} className="w-8 h-8 object-contain rounded-md" onError={(e) => { e.target.style.display = 'none'; }} />
                  <span className="text-zinc-800 dark:text-zinc-300 font-bold tracking-tight text-lg">{partner.name}</span>
                </div>
              ))}
            </div>

            {/* Row 2 - Moving Right */}
            <div className="marquee-track-right gap-6">
              {[
                { name: "Microsoft", domain: "microsoft.com" },
                { name: "Flutterwave", domain: "flutterwave.com" },
                { name: "Moniepoint", domain: "moniepoint.com" },
                { name: "Y Combinator", domain: "ycombinator.com" },
                { name: "Techstars", domain: "techstars.com" },
                { name: "Andela", domain: "andela.com" },
                // Duplicated for seamless infinite loop
                { name: "Microsoft", domain: "microsoft.com" },
                { name: "Flutterwave", domain: "flutterwave.com" },
                { name: "Moniepoint", domain: "moniepoint.com" },
                { name: "Y Combinator", domain: "ycombinator.com" },
                { name: "Techstars", domain: "techstars.com" },
                { name: "Andela", domain: "andela.com" },
              ].map((partner, idx) => (
                <div key={`r2-${idx}`} className="flex items-center gap-3 justify-center p-6 w-56 h-24 bg-zinc-100 dark:bg-white/5 rounded-2xl border border-zinc-200 dark:border-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 transition-colors opacity-60 hover:opacity-100 grayscale hover:grayscale-0">
                  <img src={`https://www.google.com/s2/favicons?domain=${partner.domain}&sz=128`} alt={`${partner.name} logo`} className="w-8 h-8 object-contain rounded-md" onError={(e) => { e.target.style.display = 'none'; }} />
                  <span className="text-zinc-800 dark:text-zinc-300 font-bold tracking-tight text-lg">{partner.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* NEW: The Dual Engine (Agency vs Learn) */}
        <div className="mb-40">
          <div className="flex flex-col text-center mb-16">
            <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">
              Two Pillars, One Vision
            </span>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
              The GHD <span className="font-serif italic text-purple-600 dark:text-purple-400">Dual Engine</span>
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
              We bridge the gap between building world-class software and training the people who build it. Our agency informs our academy curriculum, and our academy feeds top-tier talent into our agency.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            
            {/* Agency Card */}
            <div className="group relative rounded-[40px] bg-zinc-100 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 p-10 overflow-hidden hover:border-amber-500/30 transition-all duration-500">
              <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-amber-500/5 blur-[100px] rounded-full" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-8">
                  <Briefcase size={28} className="text-amber-500" />
                </div>
                <h3 className="text-3xl font-medium text-zinc-900 dark:text-white mb-4">GHD Agency</h3>
                <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed mb-8 flex-1">
                  Our elite consulting arm. We partner with fast-growing startups and global enterprises to build scalable digital products, high-throughput backend APIs, and perform extensive code audits. We deploy dedicated senior engineering pods to handle complex challenges and ensure strict delivery SLAs.
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                    <ArrowUpRight size={16} className="text-amber-500" /> Enterprise Software Development
                  </li>
                  <li className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                    <ArrowUpRight size={16} className="text-amber-500" /> Cloud Architecture & Rescue
                  </li>
                  <li className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                    <ArrowUpRight size={16} className="text-amber-500" /> Continuous Delivery Pods
                  </li>
                </ul>
              </div>
            </div>

            {/* Learn Card */}
            <div className="group relative rounded-[40px] bg-zinc-100 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 p-10 overflow-hidden hover:border-purple-500/30 transition-all duration-500">
              <div className="absolute top-0 left-0 w-[300px] h-[300px] bg-purple-500/5 blur-[100px] rounded-full" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-8">
                  <GraduationCap size={28} className="text-purple-500" />
                </div>
                <h3 className="text-3xl font-medium text-zinc-900 dark:text-white mb-4">GHD Learn</h3>
                <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed mb-8 flex-1">
                  Our AI-powered tech academy. We don't just teach syntax; we teach engineering principles. GHD Learn fuses a rigorous, industry-aligned curriculum with an intelligent, 24/7 AI tutor and automated ExamOS, allowing students to transition from complete beginners to production-ready developers.
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                    <ArrowUpRight size={16} className="text-purple-500" /> Immersive Tech Curriculum
                  </li>
                  <li className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                    <ArrowUpRight size={16} className="text-purple-500" /> ExamOS & Intelligent Flashcards
                  </li>
                  <li className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                    <ArrowUpRight size={16} className="text-purple-500" /> 24/7 AI Debugging Assistant
                  </li>
                </ul>
              </div>
            </div>

          </div>
        </div>

        {/* Stacking Cards Container - Core Principles */}
        <div className="relative flex flex-col gap-8 pb-32">
          <div className="flex flex-col text-center mb-8">
            <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">
              Our Methodology
            </span>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
              The <span className="font-serif italic text-purple-600 dark:text-purple-400">Framework</span>
            </h2>
          </div>

          {coreValues.map((feature, index) => {
            const zIndex = (index + 1) * 10;
            const topOffset = `calc(8rem + ${index * 32}px)`; 
            
            return (
              <div 
                key={feature.id}
                className="sticky w-full rounded-[48px] overflow-hidden transition-all duration-500 ease-out border backdrop-blur-xl bg-white/95 border-black/5 shadow-[0_-20px_60px_rgba(0,0,0,0.05)] dark:bg-[#09090b]/90 dark:border-white/5 dark:shadow-[0_-20px_60px_rgba(0,0,0,0.5)]"
                style={{ 
                  zIndex, 
                  top: topOffset,
                  marginBottom: index === coreValues.length - 1 ? 0 : '10rem'
                }}
              >
                <div className="px-8 py-12 md:px-16 md:py-20 w-full h-full">
                  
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
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                    <div className="lg:col-span-4 flex flex-col justify-start pt-4">
                      <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
                        {feature.description}
                      </p>
                    </div>

                    <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                      <div className="group relative w-full aspect-[4/3] md:aspect-[3/4] rounded-[32px] overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50">
                        <img 
                          src={feature.images[0]} 
                          alt={`${feature.title} Visual 1`}
                          className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                        />
                        <div className="absolute inset-0 border border-black/5 dark:border-white/5 rounded-[32px] pointer-events-none" />
                      </div>
                      <div className="group relative w-full aspect-[4/3] md:aspect-[3/4] rounded-[32px] overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 md:mt-24">
                        <img 
                          src={feature.images[1]} 
                          alt={`${feature.title} Visual 2`}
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

        {/* Corporate Timeline */}
        <div className="mb-32 max-w-4xl mx-auto">
          <div className="flex flex-col text-center mb-16">
            <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">
              Evolution
            </span>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
              Our <span className="font-serif italic text-purple-600 dark:text-purple-400">Trajectory</span>
            </h2>
          </div>
          
          <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-200 dark:before:via-zinc-800 before:to-transparent">
            {timeline.map((item, idx) => (
              <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-zinc-100 dark:bg-[#030303] dark:border-zinc-800 text-zinc-400 group-hover:text-purple-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 transition-colors z-10">
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 rounded-[24px] bg-white/50 dark:bg-[#09090b]/50 border border-zinc-200/50 dark:border-white/5 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-zinc-900 dark:text-white text-lg">{item.title}</h3>
                    <span className="font-serif italic text-purple-600 dark:text-purple-400">{item.year}</span>
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-light">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Infrastructure Map / Regions */}
        <div className="mb-32">
          <div className="rounded-[48px] bg-zinc-900 dark:bg-[#09090b] border border-zinc-800 overflow-hidden relative p-12 md:p-20 flex flex-col md:flex-row items-center justify-between gap-12">
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
             <div className="relative z-10 max-w-lg">
                <span className="text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
                  Infrastructure
                </span>
                <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-white mb-6">
                  Distributed Operations & Talent Allocation
                </h2>
                <p className="text-zinc-400 leading-relaxed font-light mb-8">
                  We operate a globally distributed engineering model. From securing local data compliance to deploying edge network caching across continents, we build systems that thrive everywhere.
                </p>
                <div className="flex flex-col gap-4">
                   <div className="flex items-center gap-3 text-sm text-zinc-300">
                     <MapPin size={16} className="text-purple-400" /> Headquarters: Lagos, Nigeria
                   </div>
                   <div className="flex items-center gap-3 text-sm text-zinc-300">
                     <Globe size={16} className="text-purple-400" /> Servicing: Africa, UK, North America
                   </div>
                   <div className="flex items-center gap-3 text-sm text-zinc-300">
                     <Building2 size={16} className="text-purple-400" /> Remote Pods: 15+ Jurisdictions
                   </div>
                </div>
             </div>
             
             {/* Abstract Map Graphic */}
             <div className="relative z-10 w-full md:w-1/2 aspect-square max-w-[400px] bg-black/40 rounded-full border border-white/10 flex items-center justify-center">
                <Globe size={180} className="text-purple-500/20" strokeWidth={0.5} />
                {/* Simulated connection nodes */}
                <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-purple-500 rounded-full animate-ping" />
                <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]" />
                <div className="absolute bottom-1/3 left-1/2 w-2 h-2 bg-amber-500 rounded-full shadow-[0_0_10px_#f59e0b]" />
             </div>
          </div>
        </div>

        {/* Leadership Core Team Grid */}
        <div className="mb-32">
          <div className="flex flex-col items-center justify-center text-center mb-16">
            <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">
              Executive Board
            </span>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
              Our <span className="font-serif italic text-purple-600 dark:text-purple-400">Leadership</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {teamMembers.map((member, idx) => (
              <div
                key={idx}
                className="group rounded-[32px] overflow-hidden transition-all duration-500 ease-out border backdrop-blur-xl bg-white/50 border-black/5 shadow-sm dark:bg-[#09090b]/50 dark:border-white/5 hover:bg-white/80 dark:hover:bg-[#09090b]/80"
              >
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200/50 dark:border-zinc-800/50">
                  <img 
                    src={member.image} 
                    alt={member.name}
                    className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105 filter grayscale group-hover:grayscale-0"
                  />
                  <div className="absolute inset-0 border border-black/5 dark:border-white/5 rounded-t-[32px] pointer-events-none" />
                </div>
                
                <div className="p-8">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500 mb-3 block">
                    {member.role}
                  </span>
                  <h3 className="text-2xl font-medium text-zinc-900 dark:text-white mb-4">{member.name}</h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-light">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AboutPage;
