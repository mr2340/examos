import React from 'react';
import { motion } from 'framer-motion';
import { Globe, MessageSquare, Link as LinkIcon } from 'lucide-react';

const teamMembers = [
  {
    name: 'Eleanor Pena',
    role: 'Lead Architect',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&auto=format&fit=crop',
    bio: 'Former senior engineer at Vercel. Expert in distributed systems and React architecture.',
    socials: { github: '#', linkedin: '#', twitter: '#' }
  },
  {
    name: 'Cameron Williamson',
    role: 'Head of AI Solutions',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop',
    bio: 'Ph.D. in Machine Learning. Architects our proprietary RAG systems and LLM integrations.',
    socials: { github: '#', linkedin: '#', twitter: '#' }
  },
  {
    name: 'Wade Warren',
    role: 'Director of Product',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&auto=format&fit=crop',
    bio: 'Obsessed with pixel-perfect design and frictionless user experiences.',
    socials: { github: '#', linkedin: '#', twitter: '#' }
  },
  {
    name: 'Jenny Wilson',
    role: 'Principal Backend Engineer',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400&auto=format&fit=crop',
    bio: 'Specializes in scaling Node.js and PostgreSQL to millions of concurrent requests.',
    socials: { github: '#', linkedin: '#', twitter: '#' }
  }
];

const TeamSection = () => {
  return (
    <section className="relative w-full py-32 bg-white dark:bg-[#030303] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
          <div className="max-w-2xl">
            <span className="text-purple-600 dark:text-purple-500 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
              Behind the Tech
            </span>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
              Meet the <span className="font-serif italic text-purple-600 dark:text-purple-500">Engineers.</span>
            </h2>
            <p className="text-lg text-zinc-500 dark:text-zinc-400 font-light leading-relaxed">
              We are a collective of obsessed designers, researchers, and engineers. We don't just teach technology—we build production-ready systems every single day.
            </p>
          </div>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {teamMembers.map((member, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative"
            >
              {/* Image Container */}
              <div className="relative w-full aspect-[4/5] rounded-[32px] overflow-hidden bg-zinc-100 dark:bg-zinc-900 mb-6 border border-zinc-200 dark:border-zinc-800">
                <img 
                  src={member.image} 
                  alt={member.name}
                  className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                />
                
                {/* Overlay Gradient on Hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Social Links that slide up */}
                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-500 flex items-center justify-center gap-4">
                  <a href={member.socials.github} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors">
                    <Globe size={18} />
                  </a>
                  <a href={member.socials.linkedin} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-blue-500 transition-colors">
                    <LinkIcon size={18} />
                  </a>
                  <a href={member.socials.twitter} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-sky-400 transition-colors">
                    <MessageSquare size={18} />
                  </a>
                </div>
              </div>

              {/* Text Info */}
              <div>
                <h3 className="text-xl font-medium text-zinc-900 dark:text-white mb-1">{member.name}</h3>
                <p className="text-purple-600 dark:text-purple-400 text-sm font-semibold uppercase tracking-wider mb-3">{member.role}</p>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm font-light leading-relaxed">
                  {member.bio}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default TeamSection;
