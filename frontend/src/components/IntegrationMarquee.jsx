import React from 'react';
import { motion } from 'framer-motion';

const integrations = [
  { name: 'Google Drive', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg' },
  { name: 'Notion', icon: 'https://upload.wikimedia.org/wikipedia/commons/e/e9/Notion-logo.svg' },
  { name: 'Slack', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg' },
  { name: 'GitHub', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg' },
  { name: 'Figma', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg' },
  { name: 'Dropbox', icon: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Dropbox_Icon.svg' },
  { name: 'VS Code', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg' },
  { name: 'Linear', icon: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/Linear_icon.svg' },
];

const IntegrationMarquee = () => {
  const duplicatedIntegrations = [...integrations, ...integrations, ...integrations];

  return (
    <section className="relative w-full py-16 bg-white dark:bg-[#030303] overflow-hidden border-t border-zinc-200 dark:border-zinc-900/50">
      
      {/* Edge Fading Gradients */}
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white to-transparent dark:from-[#030303] dark:to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-white to-transparent dark:from-[#030303] dark:to-transparent z-10 pointer-events-none" />

      <div className="flex flex-col items-center justify-center mb-10">
         <span className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">
            Integrates directly with your workflow
         </span>
      </div>

      <div className="flex w-fit">
        <motion.div
          className="flex items-center gap-12 md:gap-24 pr-12 md:pr-24"
          animate={{ x: [0, "-33.333333%"] }} // Scroll one full cycle (1/3 of the triplicated array)
          transition={{
            duration: 20,
            ease: "linear",
            repeat: Infinity,
          }}
        >
          {duplicatedIntegrations.map((app, index) => (
            <div 
              key={index} 
              className="flex items-center gap-4 opacity-40 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0 cursor-pointer"
            >
              <img src={app.icon} alt={app.name} className="w-8 h-8 md:w-10 md:h-10 dark:invert-0" style={{ filter: app.name === 'GitHub' || app.name === 'Notion' ? 'invert(1) brightness(100)' : 'none' }} />
              <span className="text-lg md:text-xl font-semibold tracking-tight text-zinc-800 dark:text-zinc-300 whitespace-nowrap">{app.name}</span>
            </div>
          ))}
        </motion.div>
      </div>

    </section>
  );
};

export default IntegrationMarquee;
