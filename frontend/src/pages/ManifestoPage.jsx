import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Cpu, Code2, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

const manifestoChapters = [
  {
    id: "01",
    title: "Engineering Without Compromise",
    icon: <Cpu className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
    content: [
      "In a world drowning in poorly optimized code, technical debt, and bloated frameworks, we draw a hard line. We build software that is inherently robust, infinitely scalable, and relentlessly fast.",
      "We do not cut corners. Whether we are deploying a massive backend architecture for a global fintech or building a streamlined frontend interface, the standard remains identical: World-Class.",
      "We believe that performance is a feature, reliability is a requirement, and engineering is a craft. We don't just write code; we architect leverage."
    ]
  },
  {
    id: "02",
    title: "Education is an Algorithm",
    icon: <Code2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
    content: [
      "Traditional education models are fundamentally broken. They optimize for memorization rather than execution. We view learning as a dynamic algorithm—one that requires immediate feedback loops, rigorous challenge, and adaptive pathways.",
      "Through GHD Learn, we are democratizing elite tech education. We fuse human expertise with advanced AI tutoring to produce engineers capable of walking into any enterprise environment and pushing production code on day one.",
      "We don't teach syntax; we teach problem-solving. We don't grant certificates; we forge engineers."
    ]
  },
  {
    id: "03",
    title: "The Global African Blueprint",
    icon: <Globe className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
    content: [
      "Talent is universally distributed, but opportunity is not. We are actively dismantling the geographical boundaries of elite software engineering.",
      "From our headquarters in Nigeria, we are exporting technological excellence to the world. We are not just participating in the global tech ecosystem; we are actively architecting its future.",
      "The next generation of unicorns, protocols, and digital infrastructure will be built by the engineers we train and the pods we deploy. This is our blueprint."
    ]
  }
];

const ManifestoPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#030303] text-zinc-900 dark:text-white font-sans selection:bg-purple-500/30 pt-24 pb-32">
      
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Navigation */}
        <Link to="/about" className="group inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-bold mb-24 transition-colors text-xs uppercase tracking-widest">
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back
        </Link>

        {/* Minimal Hero Section */}
        <header className="mb-32 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="w-16 h-1 bg-purple-600 mx-auto mb-12 rounded-full"></div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white mb-10 leading-tight">
              Software is <span className="font-serif italic text-purple-600 dark:text-purple-400">Leverage.</span>
            </h1>
            <p className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 font-light leading-relaxed max-w-2xl mx-auto">
              We believe in building systems that refuse to fail, and in cultivating the minds that will architect the next decade of technology.
            </p>
          </motion.div>
        </header>

        {/* Elegant Editorial Chapters */}
        <div className="flex flex-col gap-24 mb-40">
          {manifestoChapters.map((chapter, index) => (
            <motion.div 
              key={chapter.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="flex flex-col"
            >
              {/* Chapter Header */}
              <div className="flex items-center gap-6 mb-10 pb-6 border-b border-zinc-200 dark:border-zinc-800">
                <span className="text-2xl font-bold text-zinc-300 dark:text-zinc-700 select-none">
                  {chapter.id}
                </span>
                <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                  {chapter.title}
                </h2>
              </div>

              {/* Chapter Content */}
              <div className="space-y-8 pl-0 md:pl-12 border-l-4 border-transparent hover:border-purple-600 dark:hover:border-purple-500 transition-colors duration-500">
                {chapter.content.map((paragraph, idx) => (
                  <p key={idx} className="text-lg md:text-xl text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
                    {paragraph}
                  </p>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Elegant Call to Action */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="p-12 md:p-16 rounded-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-center"
        >
          <h3 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6">Join The Ecosystem</h3>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 font-light max-w-xl mx-auto mb-12 leading-relaxed">
            Whether you are an enterprise looking for high-fidelity digital infrastructure, or an aspiring engineer ready to master the craft.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
              className="w-full sm:w-auto px-8 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full text-sm font-bold tracking-wide hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
            >
              Engage Our Agency
            </button>
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'signup' }))}
              className="w-full sm:w-auto px-8 py-4 bg-transparent border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-full text-sm font-bold tracking-wide hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Join GHD Learn
            </button>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default ManifestoPage;
