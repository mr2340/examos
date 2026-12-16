import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

const CTA = ({ navigateTo }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      // Mock submission
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
      setEmail('');
    }
  };

  return (
    <section className="relative w-full py-32 bg-zinc-50 dark:bg-[#030303] overflow-hidden border-t border-zinc-200 dark:border-zinc-900/50">
      
      {/* Abstract Glowing Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-purple-600/10 dark:bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-[48px] p-12 md:p-20 text-center shadow-2xl relative overflow-hidden"
        >
          {/* Decorative Corner Gradients */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px]" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-pink-500/10 rounded-full blur-[80px]" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800/50 text-purple-700 dark:text-purple-400 text-sm font-semibold tracking-widest uppercase mb-8">
              <Sparkles size={16} />
              <span>Limited Early Access</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
              Join the <span className="font-serif italic text-purple-600 dark:text-purple-500">Waitlist.</span>
            </h2>
            <p className="text-lg md:text-xl text-zinc-500 dark:text-zinc-400 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
              Be among the first to experience ExamOS and our next-generation AI Tutor. We are rolling out access to 5,000 students this month.
            </p>
            
            <form onSubmit={handleSubmit} className="max-w-md mx-auto relative flex items-center mb-8">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your university email..."
                required
                className="w-full pl-6 pr-32 py-5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all shadow-inner"
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 bottom-2 px-6 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-medium transition-all flex items-center justify-center min-w-[120px]"
              >
                {submitted ? (
                  <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                    <CheckCircle2 size={18} /> Done
                  </motion.div>
                ) : (
                  <span className="flex items-center gap-2">Join <ArrowRight size={16} /></span>
                )}
              </button>
            </form>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/100?img=${i+10}`} alt="avatar" className="w-6 h-6 rounded-full border border-white dark:border-zinc-900" />
                  ))}
                </div>
                <span>Over 12,000 students joined</span>
              </div>
              <div className="hidden sm:block w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <span>No spam, unsubscribe anytime.</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
