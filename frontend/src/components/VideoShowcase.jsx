import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X } from 'lucide-react';

const VideoShowcase = () => {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section className="relative w-full py-24 bg-zinc-50 dark:bg-[#030303] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="relative w-full aspect-video rounded-[32px] md:rounded-[48px] overflow-hidden bg-zinc-900 group shadow-2xl border border-zinc-200 dark:border-zinc-800"
        >
          {/* Placeholder Image (Before Play) */}
          <img 
            src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2000&auto=format&fit=crop" 
            alt="Cinematic Showcase" 
            className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700 group-hover:scale-105"
          />
          
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/40 transition-opacity duration-500" />

          {/* Play Button Overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
            <button 
              onClick={() => setIsPlaying(true)}
              className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center border border-white/30 text-white hover:bg-white hover:text-black transition-all duration-300 hover:scale-110 shadow-2xl mb-6 group/btn"
            >
              <Play className="w-8 h-8 md:w-12 md:h-12 ml-2 fill-current" />
            </button>
            <span className="text-white font-medium tracking-widest uppercase text-sm drop-shadow-md">
              Watch The Vision
            </span>
          </div>

        </motion.div>

      </div>

      {/* Fullscreen Video Modal */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 md:p-12"
          >
            <button 
              onClick={() => setIsPlaying(false)}
              className="absolute top-6 right-6 md:top-12 md:right-12 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors z-50"
            >
              <X size={24} />
            </button>

            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-6xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl relative"
            >
              {/* Replace with your actual video iframe later */}
              <iframe 
                width="100%" 
                height="100%" 
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1" 
                title="GHD Technologies Trailer" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
};

export default VideoShowcase;
