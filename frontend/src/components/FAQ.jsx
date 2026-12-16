import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';

const faqs = [
  {
    category: "GHD Learn (Academy)",
    questions: [
      {
        q: "What is ExamOS?",
        a: "ExamOS is our proprietary AI engine that powers GHD Learn. It ingests your lecture slides, notes, and syllabus to automatically generate targeted mock exams, spaced-repetition flashcards, and a personalized study planner."
      },
      {
        q: "Do I need any programming experience?",
        a: "Not at all. We take total beginners. If you can use a computer, you can start. Our curriculum scales from absolute basics to advanced, production-grade system architecture."
      },
      {
        q: "How does the AI Tutor work?",
        a: "Unlike standard chatbots that just give you the answer, our AI Tutor is trained using the Socratic method. It analyzes your specific codebase or notes and guides you step-by-step through the problem so you actually learn."
      }
    ]
  },
  {
    category: "GHD Agency (Solutions)",
    questions: [
      {
        q: "Do you build custom software for startups?",
        a: "Yes. GHD Agency partners with startups and enterprise clients to build custom SaaS platforms, mobile applications, and AI integrations. We handle everything from UI/UX design to backend infrastructure."
      },
      {
        q: "How long does a typical agency project take?",
        a: "Timelines vary based on scope, but a standard MVP (Minimum Viable Product) usually takes between 6 to 12 weeks. We work in strict Agile sprints to ensure rapid, transparent delivery."
      }
    ]
  }
];

const FAQItem = ({ item, index }) => {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="border-b border-zinc-200 dark:border-zinc-800"
    >
      <button 
        onClick={() => setOpen(!open)} 
        className="w-full py-6 flex items-center justify-between text-left focus:outline-none group"
      >
        <span className={`text-lg md:text-xl font-medium transition-colors ${open ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400'}`}>
          {item.q}
        </span>
        <motion.div
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={`flex-shrink-0 ml-4 rounded-full p-2 transition-colors ${open ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 group-hover:bg-purple-50 dark:group-hover:bg-purple-900/20'}`}
        >
          <Plus size={20} />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <p className="pb-6 text-zinc-500 dark:text-zinc-400 font-light leading-relaxed pr-12">
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const FAQ = () => {
  return (
    <section className="relative w-full py-32 bg-white dark:bg-[#030303]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-20">
          <span className="text-purple-600 dark:text-purple-500 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
            Got Questions?
          </span>
          <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
            Frequently Asked <span className="font-serif italic text-purple-600 dark:text-purple-500">Questions.</span>
          </h2>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto font-light">
            Everything you need to know about GHD Learn, ExamOS, and our Agency services. Can't find the answer? Reach out to our team.
          </p>
        </div>

        {/* FAQ Categories */}
        <div className="space-y-16">
          {faqs.map((category, catIdx) => (
            <div key={catIdx}>
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-6 pb-2 border-b border-zinc-100 dark:border-zinc-900/50">
                {category.category}
              </h3>
              <div className="flex flex-col">
                {category.questions.map((item, qIdx) => (
                  <FAQItem key={qIdx} item={item} index={qIdx} />
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default FAQ;
