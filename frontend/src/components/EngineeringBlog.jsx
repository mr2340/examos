import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Globe, BookOpen, Terminal } from 'lucide-react';

const blogPosts = [
  {
    type: 'Insight',
    title: 'Architecting ExamOS: Scaling RAG for 10,000 Concurrent Students',
    excerpt: 'A deep dive into how we built our proprietary retrieval-augmented generation pipeline using vector databases and Edge functions.',
    date: 'Jul 2, 2026',
    readTime: '8 min read',
    image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?q=80&w=600&auto=format&fit=crop'
  },
  {
    type: 'Open Source',
    title: 'ghd-react-compiler: A drop-in optimizer for large React trees',
    excerpt: 'We are open-sourcing our internal compiler that reduces re-renders by 40% in highly dynamic dashboards.',
    date: 'Jun 15, 2026',
    readTime: 'Repo',
    image: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?q=80&w=600&auto=format&fit=crop'
  },
  {
    type: 'Insight',
    title: 'The Future of AI Tutoring: Moving Beyond Chat Interfaces',
    excerpt: 'Why conversational UI is failing education, and how spatial learning environments map better to human cognition.',
    date: 'May 28, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=600&auto=format&fit=crop'
  }
];

const EngineeringBlog = () => {
  return (
    <section className="relative w-full py-32 bg-white dark:bg-[#030303] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8 border-b border-zinc-200 dark:border-zinc-800 pb-8">
          <div className="max-w-2xl">
            <span className="text-purple-600 dark:text-purple-500 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
              Engineering & Open Source
            </span>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
              Latest from the <span className="font-serif italic text-purple-600 dark:text-purple-500">Core Team.</span>
            </h2>
            <p className="text-lg text-zinc-500 dark:text-zinc-400 font-light leading-relaxed">
              We don't just use technology, we push it forward. Read our latest architectural decisions, infrastructure deep-dives, and open-source releases.
            </p>
          </div>
          <button className="hidden md:flex items-center gap-2 px-6 py-3 rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors text-zinc-900 dark:text-white font-medium text-sm">
            View All Publications <ArrowUpRight size={16} />
          </button>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group cursor-pointer flex flex-col h-full"
            >
              {/* Image Card */}
              <div className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 mb-6 border border-zinc-200 dark:border-zinc-800">
                <img 
                  src={post.image} 
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md border ${
                    post.type === 'Open Source' 
                      ? 'bg-blue-500/80 text-white border-blue-400' 
                      : 'bg-black/60 text-white border-white/20'
                  }`}>
                    {post.type === 'Open Source' ? <Globe size={12} /> : <Terminal size={12} />}
                    {post.type}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">
                  <span>{post.date}</span>
                  <span className="flex items-center gap-1"><BookOpen size={12} /> {post.readTime}</span>
                </div>
                <h3 className="text-xl md:text-2xl font-medium text-zinc-900 dark:text-white mb-3 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {post.title}
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 font-light leading-relaxed mb-6 flex-1">
                  {post.excerpt}
                </p>
                
                {/* Read More Link */}
                <div className="mt-auto flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {post.type === 'Open Source' ? 'View Repository' : 'Read Article'} <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mobile View All Button */}
        <div className="mt-12 flex justify-center md:hidden">
          <button className="flex items-center gap-2 px-8 py-4 rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors text-zinc-900 dark:text-white font-medium text-sm w-full justify-center">
            View All Publications <ArrowUpRight size={16} />
          </button>
        </div>

      </div>
    </section>
  );
};

export default EngineeringBlog;
