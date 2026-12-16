import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext.jsx';
import apiService from '../services/api';
import { 
  Play, Star, Users, Globe, Clock, BookOpen, Layers, 
  Award, ShieldCheck, ChevronDown, CheckCircle2, ShoppingCart, 
  Heart, ArrowRight, MessageSquare, HelpCircle, User, Loader2, FileText, Sparkles
} from 'lucide-react';

// --- Sub-Components ---

const LearningOutcomes = ({ outcomes = [] }) => {
  if (!outcomes || outcomes.length === 0) return null;
  return (
    <div className="mb-12">
      <h3 className="text-xl font-bold mb-6 text-zinc-900 dark:text-white flex items-center gap-2">
        <Sparkles size={20} className="text-purple-500" /> What you'll learn
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {outcomes.map((item, idx) => (
          <div key={idx} className="flex items-start gap-3 p-4 rounded-xl bg-zinc-50 dark:bg-[#0a0a0a] border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
            <CheckCircle2 size={18} className="text-purple-500 shrink-0 mt-0.5" />
            <span className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const TabContainer = ({ course }) => {
  const [activeTab, setActiveTab] = useState('content');
  const [openModule, setOpenModule] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submitLoading, setSubmitLoading] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    if (activeTab === 'reviews' && course?._id) {
      setLoadingReviews(true);
      fetch(`/api/reviews/${course._id}`)
        .then(res => res.json())
        .then(data => {
          if (data?.data?.reviews) setReviews(data.data.reviews);
        })
        .finally(() => setLoadingReviews(false));
    }
  }, [activeTab, course._id]);

  const submitReview = async () => {
    if (!token) return alert('Please login to leave a review.');
    setSubmitLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId: course._id, rating: newReview.rating, comment: newReview.comment })
      });
      const data = await res.json();
      if (res.ok) {
        alert('Review submitted successfully!');
        setNewReview({ rating: 5, comment: '' });
        const fetchRes = await fetch(`/api/reviews/${course._id}`);
        const fetchData = await fetchRes.json();
        if (fetchData?.data?.reviews) setReviews(fetchData.data.reviews);
      } else {
        alert(data.message || 'Error submitting review.');
      }
    } catch (err) {
      alert('Network error.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const sections = course.sections || [];

  return (
    <div className="mb-12">
      <div className="flex items-center gap-6 border-b border-zinc-200 dark:border-zinc-800 mb-8 overflow-x-auto scrollbar-none">
        {['Description', 'Course Content', 'Reviews'].map(tab => (
          <button 
            key={tab} 
            className={`pb-4 text-sm font-bold tracking-wide whitespace-nowrap transition-colors relative ${activeTab === tab.toLowerCase().replace(' ', '') ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'}`}
            onClick={() => setActiveTab(tab.toLowerCase().replace(' ', ''))}
          >
            {tab}
            {activeTab === tab.toLowerCase().replace(' ', '') && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-600 to-fuchsia-500 rounded-t-full" />
            )}
          </button>
        ))}
      </div>

      <div className="min-h-[300px]">
        {activeTab === 'description' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <p className="text-zinc-700 dark:text-zinc-300 leading-loose">{course.description}</p>
            <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-500/5 to-fuchsia-500/5 border border-purple-500/10">
              <h5 className="font-bold mb-4 text-zinc-900 dark:text-white flex items-center gap-2">
                <ShieldCheck size={18} className="text-purple-500" /> Course Highlights
              </h5>
              <ul className="space-y-3">
                {[
                  "Hands-on experience with industry-standard tools",
                  "Real-world project simulation environments",
                  "Direct access to senior engineering mentors",
                  "Exclusive community of high-performing developers"
                ].map((highlight, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}

        {activeTab === 'coursecontent' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            {sections.length === 0 && <p className="text-zinc-500 italic p-6 text-center border border-dashed border-zinc-300 dark:border-zinc-800 rounded-2xl">Curriculum is being prepared.</p>}
            {sections.map((sec, sIdx) => (
              <div key={sec.id || sIdx} className="rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 bg-white dark:bg-[#0a0a0a] overflow-hidden shadow-sm">
                <div 
                  className="p-5 flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                  onClick={() => setOpenModule(openModule === sIdx ? null : sIdx)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg transition-colors ${openModule === sIdx ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                      <ChevronDown size={18} className={`transition-transform duration-300 ${openModule === sIdx ? 'rotate-180' : ''}`} />
                    </div>
                    <h6 className="font-bold text-zinc-900 dark:text-white">Section {sIdx + 1}: {sec.title}</h6>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-full shrink-0">
                    {(sec.lectures || []).length} Lectures
                  </span>
                </div>
                <AnimatePresence>
                  {openModule === sIdx && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-2 border-t border-zinc-100 dark:border-zinc-800/50 bg-zinc-50/50 dark:bg-[#030303]/50">
                        {(sec.lectures || []).map((lecture, lIdx) => (
                          <div key={lecture.id || lIdx} className="flex items-center justify-between p-3 px-4 rounded-xl hover:bg-white dark:hover:bg-[#0a0a0a] group transition-colors cursor-pointer">
                            <div className="flex items-center gap-3">
                              <div className="text-zinc-400 group-hover:text-purple-500 transition-colors">
                                {lecture.type === 'QUIZ' ? <HelpCircle size={16} /> : lecture.type === 'ARTICLE' ? <FileText size={16} /> : <Play size={16} />}
                              </div>
                              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">{lecture.title}</span>
                            </div>
                            <span className="text-xs text-zinc-500 font-mono tracking-tight bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">
                              {lecture.type === 'VIDEO' ? '10m' : lecture.type === 'QUIZ' ? 'Quiz' : 'Reading'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </motion.div>
        )}

        {activeTab === 'reviews' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="flex items-center gap-8 p-8 rounded-3xl bg-zinc-50 dark:bg-[#0a0a0a] border border-zinc-200/50 dark:border-zinc-800/50">
              <div className="text-center shrink-0">
                <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-zinc-800 to-zinc-400 dark:from-white dark:to-zinc-500 mb-2">
                  {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : '5.0'}
                </h2>
                <div className="flex items-center justify-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} className="text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Course Rating</p>
              </div>
              <div className="flex-1 hidden sm:block">
                {[5, 4, 3, 2, 1].map(star => (
                  <div key={star} className="flex items-center gap-3 mb-1.5">
                    <span className="text-xs font-bold w-12 text-zinc-400">{star} Stars</span>
                    <div className="flex-1 h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: star === 5 ? '85%' : star === 4 ? '10%' : '2%' }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {token && (
              <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0a0a0a] shadow-sm">
                <h4 className="font-bold mb-4 text-zinc-900 dark:text-white">Leave a Review</h4>
                <div className="flex gap-2 mb-4">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star 
                      key={star} 
                      size={28} 
                      className={`cursor-pointer transition-colors ${newReview.rating >= star ? 'text-amber-400 fill-amber-400' : 'text-zinc-300 dark:text-zinc-700'}`}
                      onClick={() => setNewReview({ ...newReview, rating: star })}
                    />
                  ))}
                </div>
                <textarea 
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  placeholder="Share your experience..."
                  className="w-full min-h-[100px] p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#030303] text-zinc-900 dark:text-white mb-4 focus:ring-2 focus:ring-purple-500/50 outline-none resize-y"
                />
                <button 
                  onClick={submitReview}
                  disabled={submitLoading}
                  className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition-colors disabled:opacity-50"
                >
                  {submitLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            )}

            <div className="space-y-4">
              {loadingReviews ? (
                <div className="flex justify-center p-8"><Loader2 className="animate-spin text-purple-500" /></div>
              ) : reviews.length === 0 ? (
                <p className="text-zinc-500 italic text-center p-8">No reviews yet. Be the first to review this course!</p>
              ) : (
                reviews.map(review => (
                  <div key={review.id} className="p-6 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 bg-white dark:bg-[#0a0a0a]">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-fuchsia-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
                        {review.user?.name?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-sm text-zinc-900 dark:text-white">{review.user?.name || 'Anonymous User'}</div>
                        <div className="flex gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={12} className={i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-300 dark:text-zinc-700'} />
                          ))}
                        </div>
                      </div>
                      <div className="text-xs text-zinc-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    {review.comment && <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">{review.comment}</p>}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

const FAQSection = () => {
  const [openFaq, setOpenFaq] = useState(0);
  const faqs = [
    { q: "Is the course access duration guaranteed?", a: "Yes, once enrolled, you have full access to all materials, updates, and community forums for a minimum of 3 years." },
    { q: "Can I download the videos for offline viewing?", a: "Our platform supports offline caching through our dedicated mobile app, ensuring you can learn anywhere, even without an active internet connection." },
    { q: "Will I receive a hard copy of the certificate?", a: "We provide high-resolution, cryptographically verifiable digital certificates. You can easily print these or share them directly on your professional profiles." }
  ];

  return (
    <div className="mb-20">
      <h3 className="text-xl font-bold mb-6 text-zinc-900 dark:text-white flex items-center gap-2">
        <HelpCircle size={20} className="text-purple-500" /> Frequently Asked Questions
      </h3>
      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <div key={idx} className="rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 bg-white dark:bg-[#0a0a0a] overflow-hidden shadow-sm">
            <div 
              className="p-5 flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
            >
              <span className="font-semibold text-sm text-zinc-900 dark:text-white">{faq.q}</span>
              <div className={`p-1.5 rounded-full transition-colors ${openFaq === idx ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                <ChevronDown size={16} className={`transition-transform duration-300 ${openFaq === idx ? 'rotate-180' : ''}`} />
              </div>
            </div>
            <AnimatePresence>
              {openFaq === idx && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-5 pt-0 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-800/50 mt-2">
                    {faq.a}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};

const SidebarCard = ({ course, onEnroll }) => {
  const { addToCart } = useCart();
  const discount = 70;
  const originalPrice = Math.round(course.price / (1 - discount/100));

  const totalLectures = course.sections?.reduce((acc, sec) => acc + (sec.lectures?.length || 0), 0) || 0;

  const features = [
    { icon: <Play size={16} />, label: `${totalLectures} Lectures (${course.duration || 'Self-paced'})` },
    { icon: <Clock size={16} />, label: "3 years access to course" },
    { icon: <Users size={16} />, label: "5,000+ Enrolled Students" },
    { icon: <Layers size={16} />, label: `Level: ${course.level || 'All Levels'}` },
    { icon: <Award size={16} />, label: "Certificate: Yes" },
    { icon: <Star size={16} />, label: "Average Rating: 4.9" }
  ];

  return (
    <div className="sticky top-28 w-full rounded-3xl overflow-hidden shadow-2xl relative group">
      {/* Animated Glowing Border (Majestic Tech Aesthetic) */}
      <div className="absolute inset-0 bg-gradient-to-b from-purple-500 to-fuchsia-600 opacity-20 blur-xl group-hover:opacity-40 transition-opacity duration-700 pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/50 to-fuchsia-600/50 p-[1px] rounded-3xl pointer-events-none">
        <div className="w-full h-full bg-white dark:bg-[#0a0a0a] rounded-3xl"></div>
      </div>
      
      <div className="relative z-10 p-6 md:p-8 flex flex-col bg-white dark:bg-[#0a0a0a] rounded-3xl">
        <div className="mb-6 flex items-baseline gap-3">
          <span className="text-4xl font-black tracking-tighter text-zinc-900 dark:text-white">₦{course.price?.toLocaleString()}</span>
          <span className="text-lg text-zinc-400 line-through decoration-zinc-500/50 font-medium">₦{originalPrice.toLocaleString()}</span>
        </div>
        
        <div className="mb-8 p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center gap-2">
          <Sparkles size={16} className="text-green-500" />
          <span className="text-sm font-bold text-green-600 dark:text-green-400">{discount}% Discount Applied</span>
        </div>

        <div className="flex flex-col gap-3 mb-8">
          <button onClick={onEnroll} className="w-full py-4 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-black font-black uppercase tracking-wider text-sm hover:scale-[1.02] transition-transform shadow-lg shadow-black/10 dark:shadow-white/10">
            Buy Now
          </button>
          <button onClick={() => addToCart(course)} className="w-full py-4 rounded-xl bg-zinc-100 dark:bg-[#111] text-zinc-900 dark:text-white font-bold text-sm border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-[#1a1a1a] transition-colors flex items-center justify-center gap-2">
            <ShoppingCart size={18} /> Add to Cart
          </button>
        </div>

        <div className="space-y-4 mb-8">
          <h6 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-2">This course includes</h6>
          {features.map((f, i) => (
            <div key={i} className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
              <div className="text-purple-500">{f.icon}</div>
              <span>{f.label}</span>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-white relative shadow-inner">
              <User size={20} />
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-[#0a0a0a] rounded-full z-10" title="Online"></div>
            </div>
            <div>
              <h6 className="font-bold text-sm text-zinc-900 dark:text-white">{course.coach?.role === 'ADMIN' ? 'GHD Team' : course.coach?.name || 'Instructor'}</h6>
              <p className="text-xs text-zinc-500">{course.coach?.role === 'ADMIN' ? 'Official Curriculum' : 'Course Instructor'}</p>
            </div>
          </div>
          <a href="#courses" className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline">See other courses from instructor &rarr;</a>
        </div>
      </div>
    </div>
  );
};

const RecommendationGrid = ({ recommendations = [] }) => {
  const { addToCart } = useCart();
  
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div className="mt-24 pt-16 border-t border-zinc-200 dark:border-zinc-800/50">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-10">
        <div>
          <h3 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white mb-2">You may also like</h3>
          <p className="text-zinc-500">Expand your tech stack with these high-tier courses.</p>
        </div>
        <a href="#courses" className="text-sm font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 hover:underline shrink-0">
          See all courses
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map(rc => (
          <div 
            key={rc.id || rc._id} 
            className="group rounded-3xl bg-white dark:bg-[#0a0a0a] border border-zinc-200/50 dark:border-zinc-800/50 overflow-hidden cursor-pointer hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-xl dark:hover:shadow-purple-900/10 flex flex-col h-full"
            onClick={() => window.location.hash = `#curriculum/${rc.id || rc._id}`}
          >
            <div className="w-full pt-[56.25%] relative overflow-hidden bg-zinc-100 dark:bg-zinc-900">
              <img src={rc.image || rc.thumbnail} alt={rc.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1">
                <Star size={12} className="text-amber-400 fill-amber-400" />
                4.9
              </div>
              <button className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md flex items-center justify-center text-white transition-colors">
                <Heart size={16} />
              </button>
            </div>
            <div className="p-6 flex flex-col flex-1">
              <h4 className="font-bold text-lg leading-tight mb-3 text-zinc-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-2">
                {rc.title}
              </h4>
              <div className="flex items-center gap-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">
                <span className="text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-2 py-0.5 rounded">{rc.category || 'Engineering'}</span>
                <div className="flex items-center gap-1">
                  <Users size={14} />
                  <span>{rc.enrollments?.length || 0}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white text-[10px] font-bold">
                  {rc.coach?.name?.charAt(0) || "I"}
                </div>
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{rc.coach?.name || "Instructor"}</span>
              </div>
              <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-xl font-black text-zinc-900 dark:text-white">₦{(rc.price || 0).toLocaleString()}</span>
                <button 
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-purple-600 hover:text-white dark:hover:bg-purple-600 text-zinc-900 dark:text-white text-sm font-bold transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(rc);
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main Page Component ---

const CurriculumPage = () => {
  const [course, setCourse] = useState(null);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#curriculum/')) {
        const courseId = hash.split('/')[1];
        fetchCourse(courseId);
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const fetchCourse = async (id) => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiService.getCourseById(id);
      setCourse(data);
      
      const coursesData = await apiService.getCourses(true);
      setAllCourses(coursesData.filter(c => (c.id || c._id) !== id).slice(0, 3));
    } catch (err) {
      console.error('Failed to fetch course details');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!token) {
      alert('Please login to begin enrollment');
      window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'login' }));
      return;
    }
    setPurchasing(true);
    try {
      const res = await apiService.initializePayment(course._id, token);
      if (res.status === true) {
        window.location.href = res.data.authorization_url;
      }
    } catch (err) {
      alert('Payment initialization failed');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen pt-24 bg-zinc-50 dark:bg-[#030303] flex flex-col items-center justify-center gap-4 text-zinc-900 dark:text-white">
      <Loader2 className="animate-spin text-purple-500" size={48} />
      <p className="font-bold tracking-wider uppercase text-sm text-zinc-500">Synchronizing Curriculum...</p>
    </div>
  );

  if (!course) return (
    <div className="min-h-screen pt-24 bg-zinc-50 dark:bg-[#030303] flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-black text-zinc-900 dark:text-white mb-2">Course Not Found</h2>
        <p className="text-zinc-500">We couldn't locate this architectural asset.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-20 pb-24 bg-zinc-50 dark:bg-[#030303] font-sans selection:bg-purple-500 selection:text-white transition-colors duration-500">
      {/* Course Hero Header */}
      <header className="relative w-full bg-zinc-900 dark:bg-[#0a0a0a] text-white overflow-hidden py-16 md:py-24 border-b border-zinc-800">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none translate-x-1/2 -translate-y-1/4"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-fuchsia-600/10 rounded-full blur-[100px] pointer-events-none -translate-x-1/4 translate-y-1/4"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        </div>

        <div className="container mx-auto px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mb-6">
              <span className="px-3 py-1 bg-amber-400 text-amber-950 text-xs font-black uppercase tracking-widest rounded-full">Hot & New</span>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-300">
                <Globe size={16} /> English
              </div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-300">
                <Star size={16} className="text-amber-400 fill-amber-400" /> 98% positive (1,240)
              </div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-300">
                <Users size={16} /> 5,400+ enrolled
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-6 leading-[1.1] text-transparent bg-clip-text bg-gradient-to-br from-white to-zinc-400">
              {course.title}
            </h1>
            <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {course.subtitle || course.description}
            </p>
          </div>
          
          <div className="w-full lg:w-[500px] shrink-0 relative group rounded-3xl overflow-hidden shadow-2xl border border-white/10 aspect-video">
            <img src={course.image} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white hover:scale-110 transition-all cursor-pointer">
                <Play className="text-white group-hover:text-black ml-1 transition-colors" size={28} />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Split Layout */}
      <div className="container mx-auto px-6 lg:px-8 mt-12 md:mt-16">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">
          {/* Left Column */}
          <div className="flex-1 w-full min-w-0">
            <LearningOutcomes outcomes={course.learningOutcomes} />
            <TabContainer course={course} />
            <FAQSection />
          </div>

          {/* Right Column (Sidebar) */}
          <div className="w-full lg:w-[400px] shrink-0 relative">
            <SidebarCard course={course} onEnroll={handleEnroll} />
          </div>
        </div>

        {/* Bottom Recommendations */}
        <RecommendationGrid recommendations={allCourses} />
      </div>
    </div>
  );
};

export default CurriculumPage;
