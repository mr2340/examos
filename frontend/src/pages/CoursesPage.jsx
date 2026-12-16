import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext.jsx';
import apiService from '../services/api';
import HowItWorks from '../components/HowItWorks';
import { BookOpen, CheckCircle2, Clock, Award, Layers, Sparkles, Download, HelpCircle, ShieldCheck, ChevronDown, Calendar, Loader2, ShoppingCart, ArrowRight } from 'lucide-react';

const faqsData = [
  {
    q: "How long do I have access to the course content?",
    a: "You get lifetime access! Once you're enrolled, you can learn at your own pace and revisit any lesson or project anytime in the future."
  },
  {
    q: "Do I get a certificate after completion?",
    a: "Yes! Every graduate receives a cryptographically verifiable digital certificate that can be shared on LinkedIn or with potential employers."
  },
  {
    q: "Are these courses suitable for absolute beginners?",
    a: "Absolutely. Our 'Zero to Hero' tracks are specifically designed for people with no prior technical background to build a solid foundation."
  },
  {
    q: "Is there mentorship available during the course?",
    a: "Yes. You will have access to our exclusive community Discord where instructors and senior engineers provide guidance and code reviews."
  },
  {
    q: "Can I pay for my tuition in installments?",
    a: "We offer flexible payment plans for our more intensive programs to ensure that financial constraints don't stop your engineering journey."
  }
];

const filterTabs = [
  { id: 'all', label: 'All Programs' },
  { id: 'web', label: 'Web Engineering' },
  { id: 'design', label: 'UI/UX Design' },
  { id: 'mobile', label: 'Mobile Apps' },
  { id: 'video', label: 'Video & AI' }
];

const CoursesPage = ({ navigateTo }) => {
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [openFaq, setOpenFaq] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(null);
  const { token, user } = useAuth();
  const { addToCart } = useCart();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await apiService.getCourses();
      setCourses(data);
    } catch (err) {
      console.error('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (courseId) => {
    if (!token) {
      alert('Please login to purchase a course');
      window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'login' }));
      return;
    }

    setPurchasing(courseId);
    try {
      const res = await apiService.initializePayment(courseId, token);
      if (res.status === true) {
        window.location.href = res.data.authorization_url;
      } else {
        alert('Failed to initialize payment');
      }
    } catch (err) {
      alert('Payment service unavailable');
    } finally {
      setPurchasing(null);
    }
  };

  const filteredCourses = activeTab === 'all' 
    ? courses 
    : courses.filter(c => c.category.toLowerCase().includes(activeTab.toLowerCase()));

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#030303] pt-24 pb-20 font-sans relative">
      
      {/* Majestic Grid Background */}
      <div className="absolute top-0 inset-x-0 h-[800px] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-[800px] bg-zinc-50 dark:bg-[#030303] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,transparent_20%,black_100%)] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
        
        {/* Header Section */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/30 text-purple-600 dark:text-purple-400 text-sm font-semibold mb-8 backdrop-blur-md"
          >
            <Calendar size={16} />
            <span><strong>Urgent:</strong> Q3 Fast-Track Admissions close in <strong>12 Days</strong>.</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center justify-center gap-2 text-sm font-bold tracking-widest uppercase text-zinc-500 mb-6"
          >
            <Sparkles size={16} className="text-purple-500" />
            <span>GHDcodes Tech Academy</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6"
          >
            Elite Software Engineering <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">Curriculum</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto"
          >
            Master the architecture, not just the code. Intensive programs built on real-world engineering pods, high-load simulation, and direct placement.
          </motion.p>
        </div>

        {/* Filter Pills */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-3 mb-16"
        >
          {filterTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/25' 
                  : 'bg-zinc-100 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* Courses Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-purple-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
            <AnimatePresence mode="popLayout">
              {filteredCourses.map((course, idx) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  key={course._id}
                  className="relative group h-full"
                >
                  {/* Glowing Hover Border */}
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-[32px] blur opacity-0 group-hover:opacity-30 transition duration-1000" />
                  
                  <div className="relative h-full bg-white/90 dark:bg-[#0a0a0a]/90 backdrop-blur-2xl border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden flex flex-col shadow-xl">
                    <div className="relative h-56 overflow-hidden">
                      <img src={course.image} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-4 left-4">
                        <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-full text-xs font-bold uppercase tracking-wider">
                          {course.level}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center gap-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">
                        <div className="flex items-center gap-1.5"><Clock size={14} /> {course.duration}</div>
                        <div className="flex items-center gap-1.5"><Layers size={14} /> {course.category}</div>
                      </div>
                      
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2 leading-tight group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-6 flex-grow">
                        {course.description.substring(0, 120)}...
                      </p>

                      <div className="space-y-2.5 mb-8">
                        {course.features.slice(0, 3).map((feat, fi) => (
                          <div key={fi} className="flex items-start gap-3">
                            <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                            <span className="text-sm text-zinc-700 dark:text-zinc-300 leading-tight">{feat}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-auto">
                        <div className="flex items-end gap-2 mb-6">
                          <span className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-1">Tuition</span>
                          <span className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">₦{course.price?.toLocaleString()}</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <button 
                            onClick={() => window.location.hash = `curriculum/${course._id}`}
                            className="py-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white rounded-xl font-medium text-sm transition-colors text-center"
                          >
                            Curriculum
                          </button>
                          <button 
                            onClick={() => addToCart(course)}
                            className="py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/25"
                          >
                            <ShoppingCart size={16} /> Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Bento Box Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
          <div className="bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-2xl border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <ShieldCheck size={120} className="text-purple-600" />
            </div>
            <div className="relative z-10">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white mb-4 tracking-tight">
                Cryptographically Verifiable
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
                Every graduate receives a uniquely serialized digital certificate verifiable on the global blockchain layer, instantly proving curriculum compliance to enterprise HR departments.
              </p>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-2xl border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <Award size={120} className="text-purple-600" />
            </div>
            <div className="relative z-10">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center mb-6">
                <Award size={32} />
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white mb-4 tracking-tight">
                Global Silicon Valley Standards
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
                Unlike generic video tutorials, our students code 10+ hours a week directly inside live repositories under strict code-review constraints identical to remote tech agencies.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Section */}
        <div className="max-w-3xl mx-auto mb-24">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <HelpCircle size={32} />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 dark:text-white mb-4 tracking-tight">Frequently Asked Questions</h2>
            <p className="text-zinc-600 dark:text-zinc-400">Everything you need to know about admissions and prerequisites.</p>
          </div>

          <div className="space-y-4">
            {faqsData.map((faq, idx) => (
              <div 
                key={idx}
                onClick={() => toggleFaq(idx)}
                className="bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden cursor-pointer hover:border-purple-500/50 transition-colors shadow-sm"
              >
                <div className="p-6 flex items-center justify-between">
                  <h4 className="font-semibold text-zinc-900 dark:text-white pr-8">{faq.q}</h4>
                  <motion.div animate={{ rotate: openFaq === idx ? 180 : 0 }} transition={{ duration: 0.2 }} className="shrink-0 text-zinc-400">
                    <ChevronDown size={20} />
                  </motion.div>
                </div>
                <AnimatePresence>
                  {openFaq === idx && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-6 pb-6 text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-800/50 pt-4 mt-2">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        {/* How It Works Workflow Component (Already using new design presumably, or handled internally) */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-20">
          <HowItWorks navigateTo={navigateTo} />
        </div>

      </div>
    </div>
  );
};

export default CoursesPage;
