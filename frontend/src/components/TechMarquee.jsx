import React from 'react';
import { motion } from 'framer-motion';

const techStack = [
  { name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { name: 'Node.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
  { name: 'Tailwind CSS', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg' },
  { name: 'PostgreSQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
  { name: 'Prisma', icon: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/prisma/prisma-original.svg' },
  { name: 'Figma', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg' },
  { name: 'Next.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg' },
  { name: 'TypeScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg' },
  { name: 'OpenAI', icon: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/html5/html5-original.svg' }, // Using HTML as placeholder if OpenAI not available
];

const TechMarquee = () => {
  // Double the array to ensure smooth infinite scrolling
  const duplicatedTech = [...techStack, ...techStack];

  return (
    <section className="relative w-full py-16 bg-white dark:bg-[#030303] overflow-hidden border-y border-zinc-200 dark:border-zinc-900/50">
      
      {/* Left/Right Fading Gradients for Seamless Looping */}
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white to-transparent dark:from-[#030303] dark:to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-white to-transparent dark:from-[#030303] dark:to-transparent z-10 pointer-events-none" />

      <div className="flex flex-col items-center justify-center mb-8">
         <span className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">
            Powered by Enterprise Technologies
         </span>
      </div>

      <div className="flex w-fit">
        <motion.div
          className="flex items-center gap-16 md:gap-32 pr-16 md:pr-32"
          animate={{ x: [0, "-50%"] }}
          transition={{
            duration: 25,
            ease: "linear",
            repeat: Infinity,
          }}
        >
          {duplicatedTech.map((tech, index) => (
            <div 
              key={index} 
              className="flex items-center gap-4 opacity-50 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0 cursor-pointer"
            >
              {tech.name === 'OpenAI' ? (
                <div className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center text-zinc-900 dark:text-white">
                  {/* SVG for OpenAI / Generic AI icon */}
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A6.0651 6.0651 0 0 0 19.022 19.818a5.9847 5.9847 0 0 0 3.9977-2.9 6.0462 6.0462 0 0 0-.7378-7.0969zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.0993 3.8558L12.5973 8.3829 14.6174 7.2144a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6756 8.1042v-5.6772a.79.79 0 0 0-.3927-.6813zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L8.909 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.6698zM8.909 15.356V9.821L13.75 7.025l4.841 2.796v5.535l-4.841 2.796-4.841-2.796zm1.3204-5.6961v4.35l3.5206 2.035 3.5206-2.035v-4.35L13.75 7.625l-3.5206 2.035z"/>
                  </svg>
                </div>
              ) : (
                <img src={tech.icon} alt={tech.name} className="w-10 h-10 md:w-14 md:h-14" />
              )}
              <span className="text-xl md:text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-200">{tech.name}</span>
            </div>
          ))}
        </motion.div>
      </div>

    </section>
  );
};

export default TechMarquee;
