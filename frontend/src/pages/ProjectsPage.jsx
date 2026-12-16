import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ExternalLink, FolderGit2, Sparkles, TrendingUp, 
  ChevronRight, ChevronLeft, MessageSquare, 
  Layers, Terminal, Rocket, Loader2, Play
} from 'lucide-react';
import apiService from '../services/api';

// Real Project Assets
import tngiImg from '../assets/tngi.png';
import tngi2Img from '../assets/tngi2.png';
import tianaImg from '../assets/projects/tiana_hairline.png';
import tianaVideo from '../assets/projects/tiana(vidoe).webm';
import tianaMobile from '../assets/projects/tiana(mobile).png';
import tianaTablet from '../assets/projects/tiana(tablet).png';
import dosepalImg from '../assets/projects/dosepal.png';
import dosepalMobileImg from '../assets/projects/DOSEPAL MOBILE.png';
import fedpolyImg from '../assets/projects/FEDPOPLE_HOSTEL(PC VIEW).png';
import fedpoly2Img from '../assets/projects/FEDPOLEL.png';
import fedpoly3Img from '../assets/projects/FEDPOLEL2.png';

// Asset map for mapping seed and DB keys to React imports
const assetMap = {
  tngi: tngiImg,
  tngi2: tngi2Img,
  tiana: tianaImg,
  tianaMobile: tianaMobile,
  tianaTablet: tianaTablet,
  tianaVideo: tianaVideo,
  dosepal: dosepalImg,
  dosepalMobile: dosepalMobileImg,
  fedpoly: fedpolyImg,
  fedpoly2: fedpoly2Img,
  fedpoly3: fedpoly3Img
};

const fallbackProjects = [
  {
    id: 'tngimpact',
    title: 'TNG Impact - Global NGO Ecosystem',
    category: 'impact',
    desc: 'Bespoke administrative portal and landing interface for TNG Impact NGO. Features donation tracking, volunteer registration, and real-time social impact metrics reporting.',
    techStack: ['PHP 8.x', 'MySQL', 'JavaScript', 'Bootstrap 5', 'HTML5'],
    metric: '10k+ Beneficiaries Impacted',
    bgGradient: 'from-blue-900 to-blue-950',
    images: [tngiImg, tngi2Img],
    featured: true,
    url: 'https://tngimpact.org'
  },
  {
    id: 'tpi',
    title: 'TPI - Tertiary Institution Ecosystem',
    category: 'edtech',
    desc: 'High-load educational ERP featuring unified student portals, administrative dashboards, automated result processing, and secure tuition payment routing.',
    techStack: ['PHP Modular', 'MySQL', 'jQuery', 'Bootstrap', 'Ajax'],
    metric: '5,000+ Active Student Portals',
    bgGradient: 'from-indigo-900 to-indigo-950',
    images: [],
    featured: true,
    url: 'https://tpi.tngimpact.org'
  },
  {
    id: 'dosepal',
    title: 'DosePal - Medical Adherence WebApp',
    category: 'healthtech',
    desc: 'Intelligent patient medication monitoring system with automated dosage notifications, recovery tracking, and encrypted healthcare provider communication channels.',
    techStack: ['React.js', 'Firebase', 'Node.js', 'Tailwind CSS'],
    metric: '92% Medication Compliance Rate',
    bgGradient: 'from-emerald-900 to-emerald-950',
    images: [dosepalImg, dosepalMobileImg],
    featured: true,
    url: 'https://dosepal.com.ng/'
  },
  {
    id: 'fedpolyhostel',
    title: 'FedPoly Ile-Oluji - Hostel Management',
    category: 'enterprise',
    desc: 'Unified resource management system for Federal Polytechnic Ile-Oluji, Ondo State. Handles room allocation, clearance status, and secure student residential logging.',
    techStack: ['PHP', 'MySQL', 'JavaScript', 'Custom CSS', 'Bootstrap'],
    metric: 'Deployed for Federal Institutions',
    bgGradient: 'from-orange-900 to-orange-950',
    images: [fedpolyImg, fedpoly2Img, fedpoly3Img],
    featured: false
  },
  {
    id: 'bobabafe',
    title: 'Bobabafe - Multi-Panel Real-Estate ERP',
    category: 'realestate',
    desc: 'Sophisticated multi-tier property management ecosystem featuring dedicated dashboards for Administrators, Agents, and Clients. Includes automated listing verification and lead routing.',
    techStack: ['React.js', 'Node.js', 'PostgreSQL', 'Cloudinary', 'Tailwind'],
    metric: '1,500+ Properties Managed',
    bgGradient: 'from-indigo-950 to-slate-950',
    images: [],
    featured: false
  },
  {
    id: 'bobabafe_luxury',
    title: 'Tiana Hairline - Luxury E-Commerce',
    category: 'lifestyle',
    desc: 'Premium digital storefront for a luxury hair brand. Features high-fidelity product catalogs, interactive fixing service bookings, and optimized multi-device viewing.',
    techStack: ['React.js', 'Framer Motion', 'WebM Video', 'Node.js'],
    metric: '300% Increase in Online Bookings',
    bgGradient: 'from-purple-900 to-fuchsia-900',
    images: [tianaImg, tianaTablet, tianaMobile],
    video: tianaVideo,
    featured: true,
    url: 'https://tianahairline.com'
  }
];

const ProjectVisual = ({ project }) => {
  const mediaList = [];
  if (project.video) mediaList.push({ type: 'video', src: project.video });
  if (project.images && project.images.length > 0) {
    project.images.forEach(img => mediaList.push({ type: 'image', src: img }));
  }

  const [mediaIndex, setMediaIndex] = useState(0);
  const hasMedia = mediaList.length > 0;

  useEffect(() => {
    if (mediaList.length < 2) return;
    const timer = setInterval(() => {
      setMediaIndex((prev) => (prev + 1) % mediaList.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [mediaList.length]);

  const handleNext = (e) => {
    e.preventDefault(); e.stopPropagation();
    setMediaIndex((prev) => (prev + 1) % mediaList.length);
  };

  const handlePrev = (e) => {
    e.preventDefault(); e.stopPropagation();
    setMediaIndex((prev) => (prev + (mediaList.length - 1)) % mediaList.length);
  };

  const currentMedia = mediaList[mediaIndex];

  return (
    <div className={`relative w-full aspect-video sm:aspect-[4/3] rounded-t-3xl overflow-hidden bg-gradient-to-br ${project.bgGradient || 'from-zinc-900 to-[#0a0a0a]'} group`}>
      <AnimatePresence mode="wait">
        {currentMedia?.type === 'video' ? (
          <motion.video
            key="video-slide"
            autoPlay muted loop playsInline 
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <source src={currentMedia.src} type="video/webm" />
          </motion.video>
        ) : currentMedia?.type === 'image' ? (
          <motion.img
            key={currentMedia.src}
            src={currentMedia.src}
            alt={`${project.title} slide`}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
        ) : null}
      </AnimatePresence>

      {/* Hover Overlay Controls */}
      {mediaList.length > 1 && (
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-between px-4 opacity-0 group-hover:opacity-100">
          <button 
            className="w-8 h-8 rounded-full bg-black/50 backdrop-blur border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            onClick={handlePrev} aria-label="Previous"
          >
            <ChevronLeft size={16} />
          </button>
          <button 
            className="w-8 h-8 rounded-full bg-black/50 backdrop-blur border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            onClick={handleNext} aria-label="Next"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Floating Badges */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10 pointer-events-none">
        <span className="px-3 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-wider text-white">
          {project.category}
        </span>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-bold text-emerald-400">
          <TrendingUp size={12} />
          <span>{project.metric}</span>
        </div>
      </div>

      {mediaList.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
          {mediaList.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-1 rounded-full transition-all ${idx === mediaIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/30'}`} 
            />
          ))}
        </div>
      )}

      {/* Fallback Mockup Graphics */}
      {!hasMedia && (
        <div className="absolute inset-x-8 -bottom-12 top-12 bg-white dark:bg-[#0a0a0a] rounded-t-xl border-t border-x border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
          <div className="h-8 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0a0a0a]/50 flex items-center px-4 gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" /> 
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" /> 
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
          </div>
          <div className="flex-1 p-6 flex flex-col gap-4">
            <div className="h-2 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full" />
            <div className="h-2 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
            <div className="h-2 w-5/6 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
          </div>
        </div>
      )}
    </div>
  );
};

const ProjectsPage = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await apiService.getProjects();
        if (data && data.length > 0) {
          const mapped = data.map(p => {
            const mappedImages = p.images?.map(k => assetMap[k] || k).filter(Boolean) || [];
            const mappedVideo = assetMap[p.video] || p.video || '';
            
            return {
              id: p._id,
              title: p.name,
              category: p.category || 'enterprise',
              desc: p.description || '',
              techStack: p.techStack || [],
              metric: p.metric || 'Deployed Case Study',
              bgGradient: p.bgGradient || 'from-zinc-900 to-[#0a0a0a]',
              images: mappedImages,
              video: mappedVideo,
              featured: p.featured,
              url: p.url
            };
          });
          setProjects(mapped);
        } else {
          setProjects(fallbackProjects);
        }
      } catch (err) {
        console.error('Failed to load portfolio DB, triggering fallback assets:', err);
        setProjects(fallbackProjects);
      } finally {
        setLoading(false);
      }
    };
    loadProjects();
  }, []);

  const filteredProjects = activeTab === 'all'
    ? projects
    : projects.filter(p => p.category === activeTab);

  const simpleWorkflow = [
    {
      icon: <MessageSquare size={26} />,
      title: "Talk To Us",
      text: "Tell us about your project idea. We listen to your needs and give you expert advice.",
      label: "Start Now"
    },
    {
      icon: <Layers size={26} />,
      title: "Get A Plan",
      text: "We create a simple roadmap and choose the best tools to build your project perfectly.",
      label: "See Plan"
    },
    {
      icon: <Terminal size={26} />,
      title: "We Build It",
      text: "Our team starts coding. We show you the work as we go so you can give feedback.",
      label: "Track Progress"
    },
    {
      icon: <Rocket size={26} />,
      title: "We Launch",
      text: "Your project goes live for the world to see. We stay with you to keep it running smoothly.",
      label: "Get Started"
    }
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#030303] text-zinc-900 dark:text-white font-sans selection:bg-purple-500/30">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-32 relative z-10">
        
        {/* Header Block */}
        <div className="max-w-4xl mx-auto text-center mb-16 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 mb-8"
          >
            <FolderGit2 size={14} className="text-purple-600 dark:text-purple-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">GHDcodes Portfolio</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-semibold tracking-tight text-zinc-900 dark:text-white mb-6"
          >
            Our Best <span className="font-serif italic text-purple-600 dark:text-purple-400">Work.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 font-light leading-relaxed max-w-2xl mx-auto mb-12"
          >
            See the amazing projects we have built for our clients across Africa and beyond.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {[
              { id: 'all', label: 'All Projects' },
              { id: 'impact', label: 'NGO' },
              { id: 'edtech', label: 'Education' },
              { id: 'healthtech', label: 'Health' },
              { id: 'realestate', label: 'Real Estate' },
              { id: 'lifestyle', label: 'Store' },
              { id: 'enterprise', label: 'Corporate' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20'
                    : 'bg-white dark:bg-[#0a0a0a] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:border-purple-500/50 hover:text-purple-600 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </motion.div>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="py-32 flex flex-col items-center text-center">
            <Loader2 className="animate-spin text-purple-600 dark:text-purple-500 mb-6" size={48} />
            <p className="text-zinc-500 font-bold uppercase tracking-widest">Accessing case study databases...</p>
          </div>
        ) : (
          <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-40">
            <AnimatePresence mode='popLayout'>
              {filteredProjects.map((proj, pIdx) => (
                <motion.div
                  key={proj.id} layout
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, delay: pIdx * 0.05 }}
                  className="bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-none rounded-3xl overflow-hidden group hover:-translate-y-1 transition-transform duration-300 flex flex-col h-full"
                >
                  <ProjectVisual project={proj} />
                  
                  <div className="p-8 flex-1 flex flex-col">
                    <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3 leading-tight">{proj.title}</h3>
                    <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed font-light mb-6 flex-1">
                      {proj.desc}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-8">
                      {proj.techStack.map((tech, tIdx) => (
                        <span key={tIdx} className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-900 text-[10px] font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest rounded-full">
                          {tech}
                        </span>
                      ))}
                    </div>
                    
                    <div className="mt-auto pt-6 border-t border-zinc-200 dark:border-zinc-800/50">
                      {proj.url ? (
                        <a 
                          href={proj.url} target="_blank" rel="noopener noreferrer" 
                          className="flex items-center justify-between group/btn text-sm font-bold text-zinc-700 dark:text-zinc-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                        >
                          <span>Visit Live Site</span> 
                          <ExternalLink size={16} className="group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5 transition-transform" />
                        </a>
                      ) : (
                        <button 
                          className="w-full flex items-center justify-between group/btn text-sm font-bold text-zinc-700 dark:text-zinc-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                          onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
                        >
                          <span>Request Similar Project</span> 
                          <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Dynamic Scrolling Marquee */}
        <div className="w-full overflow-hidden bg-purple-600/5 border-y border-purple-500/10 py-6 mb-32 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 relative">
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-zinc-50 dark:from-[#030303] to-transparent z-10 pointer-events-none"></div>
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-zinc-50 dark:from-[#030303] to-transparent z-10 pointer-events-none"></div>
          
          <motion.div 
            animate={{ x: ["0%", "-50%"] }}
            transition={{ ease: "linear", duration: 25, repeat: Infinity }}
            className="flex whitespace-nowrap w-max"
          >
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex gap-12 items-center mx-6">
                <span className="text-xl font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Enterprise Architecture</span>
                <span className="text-purple-500 text-2xl">•</span>
                <span className="text-xl font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">High-Fidelity UI/UX</span>
                <span className="text-purple-500 text-2xl">•</span>
                <span className="text-xl font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Zero-Compromise Security</span>
                <span className="text-purple-500 text-2xl">•</span>
                <span className="text-xl font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Global Scale</span>
                <span className="text-purple-500 text-2xl">•</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Dynamic Promo 10k Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-40 relative rounded-[40px] overflow-hidden bg-zinc-900 dark:bg-black p-[1px] shadow-2xl shadow-purple-900/20 group"
        >
          {/* Animated Gradient Border */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-amber-600 opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          <div className="relative h-full w-full bg-zinc-50 dark:bg-[#09090b] rounded-[39px] p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 overflow-hidden">
            
            {/* Inner Glows */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 blur-[100px] rounded-full"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 blur-[100px] rounded-full"></div>

            <div className="flex-1 text-center lg:text-left relative z-10">
              <motion.div 
                animate={{ y: [0, -5, 0] }} 
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="inline-block px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full text-xs font-bold uppercase tracking-widest mb-8 border border-purple-200 dark:border-purple-700/50"
              >
                Limited Time Web Offer
              </motion.div>
              <h3 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white mb-6 leading-tight">
                High-Converting <br className="hidden md:block"/> Landing Pages
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-lg font-light leading-relaxed mb-10 max-w-xl">
                Launch your digital storefront in record time. We architect ultra-fast, mobile-responsive professional landing pages tailored to turn visitors into paying customers instantly.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center lg:items-start gap-4 text-sm font-bold text-zinc-700 dark:text-zinc-300">
                <span className="flex items-center gap-2 bg-white dark:bg-zinc-900 px-4 py-2 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800"><Sparkles size={16} className="text-purple-500" /> Blazing Fast</span>
                <span className="flex items-center gap-2 bg-white dark:bg-zinc-900 px-4 py-2 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800"><Sparkles size={16} className="text-purple-500" /> 100% Mobile Ready</span>
                <span className="flex items-center gap-2 bg-white dark:bg-zinc-900 px-4 py-2 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800"><Sparkles size={16} className="text-purple-500" /> SEO Optimized</span>
              </div>
            </div>
            
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="shrink-0 bg-white dark:bg-zinc-900 p-10 rounded-[32px] border border-zinc-200 dark:border-zinc-800 text-center min-w-[320px] shadow-2xl shadow-zinc-200/50 dark:shadow-none relative z-10"
            >
              <div className="flex flex-col items-center gap-2 mb-8">
                <span className="text-zinc-400 line-through text-xl font-medium decoration-red-500/50">₦50,000</span>
                <span className="text-6xl font-black text-zinc-900 dark:text-white tracking-tighter">₦10k</span>
                <span className="text-xs font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-4 py-1.5 rounded-full mt-3">Flat Setup Fee</span>
              </div>
              <button 
                className="w-full py-5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl transition-colors uppercase tracking-widest text-sm shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)]"
                onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'promo10k' } }))}
              >
                Claim Offer Now
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* Simplified "How We Build Your Project" */}
        <div className="mb-40">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white mb-4">How We Build Your Project</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-lg font-light leading-relaxed">A simple 4-step process to bring your idea to life.</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {simpleWorkflow.map((step, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 p-8 rounded-[32px] relative group hover:-translate-y-1 transition-transform shadow-xl shadow-zinc-200/20 dark:shadow-none"
              >
                <div className="absolute top-8 right-8 text-6xl font-black text-zinc-100 dark:text-zinc-900 select-none group-hover:text-purple-100 dark:group-hover:text-purple-900/30 transition-colors">
                  {idx + 1}
                </div>
                <div className="w-14 h-14 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-500 mb-6 relative z-10">
                  {step.icon}
                </div>
                <h4 className="text-xl font-bold text-zinc-900 dark:text-white mb-3 relative z-10">{step.title}</h4>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-light relative z-10">{step.text}</p>
                
                {/* Visual Connector for Desktop */}
                {idx < 3 && <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-px bg-zinc-200 dark:bg-zinc-800 z-0" />}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Enterprise Callout */}
        <div className="bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-none rounded-[32px] p-10 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left transition-colors">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-16 h-16 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-500 shrink-0">
              <Sparkles size={32} />
            </div>
            <div>
              <h4 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Custom Project Request?</h4>
              <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">We can architect any custom software or application you need.</p>
            </div>
          </div>
          <button 
            className="px-8 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold rounded-full transition-colors uppercase tracking-widest text-sm whitespace-nowrap"
            onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
          >
            Talk To Us
          </button>
        </div>
        
      </div>
    </div>
  );
};

export default ProjectsPage;
