import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ProClassroom } from '../Dashboard/ProClassroom';
import './AITutorComponent.css';

export const AITutorComponent = () => {
  const [topic, setTopic] = useState('');
  const [activeCourseData, setActiveCourseData] = useState(() => {
    try {
      const saved = localStorage.getItem('ghd_activeCourseData');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [savedCourses, setSavedCourses] = useState([]);
  const [userStats, setUserStats] = useState({
    inProgress: 0, lessonsCompleted: 0, flashcardsReviewed: 0, quizzesPassed: 0, streak: 0
  });
  const [loading, setLoading] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const { token, user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'there';
  const school    = user?.school || user?.institution || null;

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleParams, setScheduleParams] = useState({
    scheduleFrequency: 'daily',
    scheduleDays: [],
    scheduleTime: '18:00'
  });

  // Search / chat UI state (must be declared before any early return)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [globalSearchResults, setGlobalSearchResults] = useState(null);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [previewCourse, setPreviewCourse] = useState(null);
  const [requestLoading, setRequestLoading] = useState(false);
  const [courseRequested, setCourseRequested] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([{
    role: 'assistant',
    text: "Hi! I'm your AI Tutor. Ask me anything about your enrolled courses — I'll find the relevant lesson and give you a personalised explanation."
  }]);
  const [chatLoading, setChatLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(null);

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestForm, setRequestForm] = useState({
    title: '',
    category: '',
    skillLevel: '',
    learningGoal: '',
    purpose: '',
    notes: ''
  });

  const [activeHowStep, setActiveHowStep] = useState(0);
  const [isHoveringHow, setIsHoveringHow] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const libraryRef = React.useRef(null);

  useEffect(() => {
    const hasSeen = localStorage.getItem('ghd_ait_onboarding_seen');
    if (!hasSeen) {
      setShowOnboarding(true);
    }
  }, []);

  const handleContinueOnboarding = () => {
    localStorage.setItem('ghd_ait_onboarding_seen', 'true');
    setShowOnboarding(false);
  };

  useEffect(() => {
    if (isHoveringHow) return;
    const interval = setInterval(() => {
      setActiveHowStep((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, [isHoveringHow]);

  useEffect(() => {
    if (activeCourseData) {
      localStorage.setItem('ghd_activeCourseData', JSON.stringify(activeCourseData));
    } else {
      localStorage.removeItem('ghd_activeCourseData');
    }
  }, [activeCourseData]);

  useEffect(() => {
    fetchSavedCourses();
    fetchUserStats();
  }, [token]);

  const fetchUserStats = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/tutor/stats', { headers: { 'Authorization': `Bearer ${token}` } });
      const json = await res.json();
      if (res.ok && json.data?.stats) setUserStats(json.data.stats);
    } catch (err) {
      console.error('Failed to fetch user stats', err);
    }
  };

  const fetchSavedCourses = async () => {
    if (!token) { setLoadingCourses(false); return; }
    try {
      const res = await fetch('/api/ai/courses', { headers: { 'Authorization': `Bearer ${token}` } });
      const json = await res.json();
      if (res.ok && json.data?.courses) setSavedCourses(json.data.courses);
    } catch (err) {
      console.error('Failed to fetch saved AI courses', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  const mergeCourseSteps = (course) => {
    if (!course || !course.fullContent || !course.fullContent.modules) {
      return course;
    }
    const fullContent = JSON.parse(JSON.stringify(course.fullContent));
    const steps = course.steps || [];
    let flatIndex = 0;
    fullContent.modules.forEach(m => {
      if (m.lessons) {
        m.lessons.forEach(l => {
          const dbStep = steps[flatIndex];
          if (dbStep) {
            l.theory = dbStep.content;
            l.id = dbStep.id;
            l.completed = dbStep.isCompleted;
          }
          flatIndex++;
        });
      }
    });
    return {
      ...course,
      fullContent
    };
  };

  const openScheduleModal = () => {
    if (!topic.trim()) return alert('Please enter a topic to learn about.');
    setShowScheduleModal(true);
  };

  const [loadingStatus, setLoadingStatus] = useState('scanning');
  const [fromCache, setFromCache] = useState(false);

  const triggerCourseCompilation = async (skipSchedule = false) => {
    setShowScheduleModal(false);
    setLoading(true);
    setLoadingStatus('scanning');
    setFromCache(false);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 180000);

      const payload = {
        topic: topic.trim(),
        ...(skipSchedule ? {} : scheduleParams)
      };

      // Show 'scanning' status briefly so user sees it
      await new Promise(r => setTimeout(r, 600));
      setLoadingStatus('generating');

      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      let json = {};
      try { json = await res.json(); } catch { /* ignore */ }

      if (res.ok && json.data?.course) {
        const merged = mergeCourseSteps(json.data.course);
        setActiveCourseData(merged);
        setFromCache(json.data.fromCache || false);
        setTopic('');
        fetchSavedCourses();
      } else {
        alert(json.message || 'Failed to create the course. Please try again.');
      }
    } catch (err) {
      console.error('[AI Tutor] Generate error:', err);
      if (err.name === 'AbortError') {
        alert('Course generation timed out. Please try again in a moment.');
      } else {
        alert('Could not reach the backend. Make sure the server is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExtendCourse = async (courseId) => {
    if (!courseId) return;
    try {
      const res = await fetch('/api/ai/extend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ courseId })
      });
      const json = await res.json();
      if (res.ok && json.data?.course) {
        const merged = mergeCourseSteps(json.data.course);
        setActiveCourseData(merged);
        fetchSavedCourses();
      } else {
        alert(json.message || 'Failed to extend the course.');
      }
    } catch (err) {
      console.error(err);
      alert('Error extending the course.');
    }
  };

  const openSavedCourse = (course) => {
    if (course.fullContent?.modules) {
      const merged = mergeCourseSteps(course);
      setActiveCourseData(merged);
    } else {
      alert('This course uses an older format. Generate a new one to use the Pro Classroom.');
    }
  };

  const handleGenerateTheory = async (stepId, lessonTitle, topic) => {
    try {
      const res = await fetch('/api/ai/lessons/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ stepId, lessonTitle, topic })
      });

      let json = {};
      try {
        json = await res.json();
      } catch (parseErr) {
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}: ${res.statusText}`);
        }
      }

      if (res.ok && json.data?.step) {
        setActiveCourseData(prev => {
          if (!prev) return prev;
          const steps = prev.steps.map(s => s.id === stepId ? { ...s, content: json.data.step.content } : s);
          const updated = { ...prev, steps };
          return mergeCourseSteps(updated);
        });
        return true;
      } else {
        alert(json.message || `Failed to generate deep dive theory (Status ${res.status}).`);
      }
    } catch (err) {
      console.error(err);
      alert('Error generating deep dive theory: ' + err.message);
    }
    return false;
  };

  // ── Active Course: show Pro Classroom ─────────────────────────────────
  if (activeCourseData) {
    return (
      <ProClassroom
        courseId={activeCourseData.id}
        generatedCourseData={activeCourseData.fullContent || activeCourseData}
        onBack={() => {
          setActiveCourseData(null);
          fetchSavedCourses();
        }}
        onExtendCourse={handleExtendCourse}
        onGenerateTheory={handleGenerateTheory}
      />
    );
  }

  // ── Course Library / Search UI ─────────────────────────────────────────

  const handleAskTutor = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);

    // Simulate AI tutor flow (searching lesson → personalised response)
    const steps = [
      'Searching your course library...',
      'Loading relevant lesson content...',
      'Generating personalised response...'
    ];
    for (const step of steps) {
      setChatMessages(prev => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last?.role === 'thinking') {
          updated[updated.length - 1] = { role: 'thinking', text: step };
        } else {
          updated.push({ role: 'thinking', text: step });
        }
        return updated;
      });
      await new Promise(r => setTimeout(r, 700));
    }

    // Replace thinking bubble with actual response
    setChatMessages(prev => {
      const filtered = prev.filter(m => m.role !== 'thinking');
      return [...filtered, {
        role: 'assistant',
        text: `Great question! Based on your enrolled courses, here's what I found:\n\n**${userMsg}** is covered in your curriculum. I recommend reviewing the relevant module lesson carefully. Would you like me to break this concept down step by step, generate practice questions, or create a quick summary?`
      }];
    });
    setChatLoading(false);
  };


  const howItWorks = [
    {
      Icon: Icons.Compass,
      title: 'Explore the Premium Library',
      desc:  `Browse our curated collection of high-quality courses or request a new topic if you can't find it.`,
      color: '#7c3aed',
    },
    {
      Icon: Icons.Sparkles,
      title: 'Your Embedded AI Tutor',
      desc:  `Our AI acts as your personal tutor within every lesson, offering translations, summaries, and practice.`,
      color: '#6366f1',
    },
    {
      Icon: Icons.BookOpen,
      title: 'Structured Learning',
      desc:  `Work through comprehensive modules, smart flashcards, and adaptive quizzes at your own pace.`,
      color: '#3b82f6',
    },
    {
      Icon: Icons.Trophy,
      title: 'Track Progress & Grow',
      desc:  `Your entire learning journey is tracked. Monitor your streak, scores, and pick up where you left off.`,
      color: '#10b981',
    },
  ];

  const isCourseMatch = (course, query) => {
    if (!query.trim()) return true;
    const title = (course.fullContent?.courseTitle || course.topic || '').toLowerCase();
    
    // Ignore common conversational words
    const stopWords = ['i', 'want', 'to', 'learn', 'a', 'an', 'the', 'for', 'about', 'how', 'can', 'my', 'is', 'what', 'full', 'course', 'courses', 'basic', 'basics', 'like', 'show', 'me'];
    
    // Extract actual keywords
    const keywords = query.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 1 && !stopWords.includes(w));
    
    if (keywords.length === 0) {
      return title.includes(query.toLowerCase());
    }
    
    // Match if the title contains ANY of the important keywords
    return keywords.some(kw => title.includes(kw));
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearchAttempted(true);
    setSearchLoading(true);
    setCourseRequested(false);

    // 1. Check local saved courses first
    const localMatch = savedCourses.filter(c => isCourseMatch(c, searchQuery));

    if (localMatch.length > 0) {
      setSearchLoading(false);
      setGlobalSearchResults(null);
      libraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // 2. Search global MySQL database
    try {
      const res = await fetch(`/api/courses/search?q=${encodeURIComponent(searchQuery)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (res.ok && data.courses && data.courses.length > 0) {
        setGlobalSearchResults(data.courses);
      } else {
        setGlobalSearchResults([]); // Empty array indicates not found anywhere
      }
    } catch (err) {
      console.error('Error searching global courses:', err);
      setGlobalSearchResults([]); // Fallback to not found
    } finally {
      setSearchLoading(false);
      libraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenRequestModal = () => {
    setRequestForm(prev => ({ ...prev, title: searchQuery || '' }));
    setShowRequestModal(true);
  };

  const handleRequestCourse = async (e) => {
    if (e) e.preventDefault();
    setRequestLoading(true);
    try {
      const res = await fetch('/api/tutor/course-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(requestForm)
      });
      if (!res.ok) await new Promise(r => setTimeout(r, 800));
      setCourseRequested(true);
      setTimeout(() => {
        setShowRequestModal(false);
        setCourseRequested(false);
        setRequestForm({ title: '', category: '', skillLevel: '', learningGoal: '', purpose: '', notes: '' });
      }, 2000);
    } catch (err) {
      console.error('Error searching global courses:', err);
    } finally {
      setRequestLoading(false);
    }
  };

  const filteredCourses = savedCourses.filter(c => isCourseMatch(c, searchQuery));

  return (
    <div className="ait-root">

      {/* ── HERO ─────────────────────────────────────────── */}
      <div className="ait-hero">

        {/* Badge row */}
        <div className="ait-badge-row">
          <span className="ait-badge ait-badge--purple">
            <Icons.BrainCircuit size={12} /> AI Workspace
          </span>
          <span className="ait-badge ait-badge--green">
            <Icons.Zap size={10} /> Active
          </span>
        </div>

        {/* Greeting line */}
        {user && (
          <p className="ait-greeting">
            Welcome back, {firstName}{school ? ` from ${school}` : ''}.
          </p>
        )}

        {/* Main heading */}
        <h2 className="ait-hero-heading">
          Your AI Learning
          <br />
          <span className="ait-hero-heading-gradient">
            Workspace
          </span>
        </h2>

        <p className="ait-hero-sub">
          Your intelligent learning command center. Track your progress, continue where you left off, and explore new courses.
        </p>

        {/* Quick Stats */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'In Progress', val: userStats.inProgress, icon: <Icons.PlayCircle size={18} style={{ color: '#8b5cf6' }} /> },
            { label: 'Lessons', val: userStats.lessonsCompleted, icon: <Icons.CheckCircle size={18} style={{ color: '#10b981' }} /> },
            { label: 'Flashcards', val: userStats.flashcardsReviewed, icon: <Icons.Layers size={18} style={{ color: '#3b82f6' }} /> },
            { label: 'Quizzes', val: userStats.quizzesPassed, icon: <Icons.Award size={18} style={{ color: '#f59e0b' }} /> },
            { label: 'Streak', val: userStats.streak, icon: <Icons.Flame size={18} style={{ color: '#ef4444' }} /> }
          ].map(stat => (
            <div key={stat.label} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', background: 'var(--surface-card)', border: '1px solid var(--border)', borderRadius: '14px', minWidth: '130px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
              <div style={{ padding: '0.5rem', background: 'var(--bg)', borderRadius: '10px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {stat.icon}
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--text)', lineHeight: '1.1' }}>{stat.val}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.1rem', fontWeight: '700' }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="ait-search-btn" onClick={() => libraryRef.current?.scrollIntoView({ behavior: 'smooth' })} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem' }}>
            <Icons.Play size={16} /> Continue Learning
          </button>
          <button className="ait-search-btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--surface-card)', color: 'var(--text)', border: '1px solid var(--border)', padding: '0.75rem 1.5rem' }} onClick={() => libraryRef.current?.scrollIntoView({ behavior: 'smooth' })}>
            <Icons.Compass size={16} /> Browse Courses
          </button>
          <button className="ait-search-btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--surface-card)', color: 'var(--text)', border: '1px solid var(--border)', padding: '0.75rem 1.5rem' }}>
            <Icons.PlusCircle size={16} /> Request Course
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showOnboarding && (
          <motion.div 
            className="ait-onboarding-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="ait-how-section ait-onboarding-modal"
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <div className="ait-how-header">
                <span className="ait-how-eyebrow">Simple. Fast. Powerful.</span>
                <h3 className="ait-how-title">How It Works</h3>
              </div>
              <div className="ait-how-dynamic-grid">
                {/* Tabs on Left */}
                <div className="ait-how-tabs">
                  {howItWorks.map((step, i) => {
                    const isActive = activeHowStep === i;
                    return (
                      <div 
                        key={i} 
                        className={`ait-how-tab ${isActive ? 'ait-how-tab--active' : ''}`} 
                        onClick={() => setActiveHowStep(i)}
                        style={{ '--tab-color': step.color }}
                      >
                        <div className="ait-how-tab-icon" style={{ background: isActive ? step.color : 'var(--surface-card)', color: isActive ? '#fff' : 'var(--text-muted)' }}>
                          <step.Icon size={20} />
                        </div>
                        <div className="ait-how-tab-content">
                          <div className="ait-how-tab-title" style={{ color: isActive ? 'var(--text)' : 'var(--text-muted)' }}>{step.title}</div>
                          <AnimatePresence>
                            {isActive && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }} 
                                animate={{ height: 'auto', opacity: 1 }} 
                                exit={{ height: 0, opacity: 0 }}
                                className="ait-how-tab-desc"
                              >
                                {step.desc}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Dynamic Preview on Right */}
                <div className="ait-how-preview">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeHowStep}
                      initial={{ opacity: 0, scale: 0.95, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 1.05, filter: 'blur(4px)' }}
                      transition={{ duration: 0.3 }}
                      className="ait-how-preview-container"
                      style={{ '--preview-color': howItWorks[activeHowStep].color }}
                    >
                      {/* Decorative background glow */}
                      <div className="ait-preview-glow" style={{ background: howItWorks[activeHowStep].color }}></div>
                      
                      {/* Specific UI for each step */}
                      <div className="ait-preview-visual">
                        {activeHowStep === 0 && (
                          <div className="preview-ui-search">
                            <div className="preview-search-bar">
                              <Icons.Search size={18} color="var(--text-muted)" />
                              <span className="typing-text">I want to learn Graphic Design...<span className="cursor">|</span></span>
                            </div>
                            <div className="preview-search-skeletons">
                              <div className="ps-line" style={{ width: '100%' }}></div>
                              <div className="ps-line" style={{ width: '70%' }}></div>
                            </div>
                          </div>
                        )}
                        {activeHowStep === 1 && (
                          <div className="preview-ui-build">
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 8, ease: "linear" }}>
                              <Icons.Settings size={48} color={howItWorks[1].color} opacity={0.2} />
                            </motion.div>
                            <div className="build-cards">
                              <motion.div initial={{x:-20, opacity:0}} animate={{x:0, opacity:1}} transition={{delay:0.1}} className="build-card"><Icons.Layout size={16} /> Generating Syllabus...</motion.div>
                              <motion.div initial={{x:-20, opacity:0}} animate={{x:0, opacity:1}} transition={{delay:0.3}} className="build-card"><Icons.FileText size={16} /> Creating Flashcards...</motion.div>
                              <motion.div initial={{x:-20, opacity:0}} animate={{x:0, opacity:1}} transition={{delay:0.5}} className="build-card"><Icons.CheckCircle size={16} /> Course Ready!</motion.div>
                            </div>
                          </div>
                        )}
                        {activeHowStep === 2 && (
                          <div className="preview-ui-learn">
                            <div className="learn-video-placeholder">
                              <Icons.PlayCircle size={48} color={howItWorks[2].color} />
                            </div>
                            <div className="learn-progress-bar">
                              <motion.div initial={{width: '0%'}} animate={{width: '65%'}} transition={{duration: 1, delay: 0.2}} className="learn-progress-fill"></motion.div>
                            </div>
                          </div>
                        )}
                        {activeHowStep === 3 && (
                          <div className="preview-ui-track">
                            <div className="track-chart-ring">
                              <Icons.Trophy size={40} color={howItWorks[3].color} />
                            </div>
                            <div className="track-stats">
                              <div className="track-stat">
                                <span className="ts-num">12</span>
                                <span className="ts-label">Lessons</span>
                              </div>
                              <div className="track-stat">
                                <span className="ts-num">95%</span>
                                <span className="ts-label">Score</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="ait-onboarding-actions">
                <button className="ait-onboarding-continue" onClick={handleContinueOnboarding}>
                  Continue to AI Tutor <Icons.ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── COURSE CONTENT ───────────────────────────────── */}
      <div className="ait-content" ref={libraryRef}>

        {/* 4.2 Continue Learning */}
        {!loadingCourses && savedCourses.length > 0 && (
          <div style={{ marginBottom: '3rem' }}>
            <div className="ait-library-header">
              <h3 className="ait-library-title">
                <Icons.BookOpen size={18} style={{ color: '#7c3aed' }} />
                Continue Learning {savedCourses.length > 0 && `(${savedCourses.length})`}
              </h3>
            </div>
            
            <div className="ait-course-list">
              {savedCourses.map(course => {
                const modules = course.fullContent?.modules || [];
                const totalLes = modules.reduce((a, m) => a + (m.lessons?.length || 0), 0);
                const totalCards = modules.flatMap(m => m.lessons || []).reduce((a, l) => a + (l.flashcards?.length || 0), 0);
                
                const totalSteps = course.steps?.length || 0;
                const completedSteps = course.steps?.filter(s => s.isCompleted)?.length || 0;
                const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

                return (
                  <motion.div
                    key={course.id}
                    className="ait-course-card"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => openSavedCourse(course)}
                  >
                    <div className="ait-course-icon-wrap">
                      <Icons.BookOpen size={20} />
                    </div>
                    <div className="ait-course-body">
                      <div className="ait-course-title">
                        {course.fullContent?.courseTitle || course.topic}
                      </div>
                      <div className="ait-course-badges">
                        {modules.length > 0   && <span className="ait-meta-badge">{modules.length} modules</span>}
                        {totalLes > 0         && <span className="ait-meta-badge">{totalLes} lessons</span>}
                        {totalCards > 0       && <span className="ait-meta-badge">{totalCards} flashcards</span>}
                      </div>
                      <div className="ait-course-progress-container">
                        <div className="ait-course-progress-header">
                          <span className="ait-course-progress-label">Course Progress</span>
                          <span className="ait-course-progress-pct">{progressPct}%</span>
                        </div>
                        <div className="ait-course-progress-bar-bg">
                          <div className="ait-course-progress-bar-fill" style={{ width: `${progressPct}%` }}></div>
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '70%' }}>
                            <strong>Next:</strong> {modules[0]?.title || 'Introduction'}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                            <Icons.Clock size={10} /> 15m
                          </span>
                        </div>
                      </div>
                    </div>
                    <button className="ait-preview-btn" style={{ background: '#7c3aed', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 'bold' }}>Resume</button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4.3 Explore Course Library */}
        <div>
          <div className="ait-library-header" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h3 className="ait-library-title">
              <Icons.Globe size={18} style={{ color: '#3b82f6' }} />
              Explore Course Library
            </h3>
            
            <form className="ait-search-row" style={{ margin: 0, maxWidth: '400px', flex: '1 1 300px' }} onSubmit={handleSearch}>
              <input
                type="text"
                className="ait-search-input"
                placeholder={`Search courses... e.g. React, Figma...`}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}
              />
              <button type="submit" className="ait-search-btn" disabled={searchLoading} style={{ padding: '0.6rem 1rem' }}>
                <Icons.Search size={14} /> Search
              </button>
            </form>
          </div>

          {/* Category Filters */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', marginRight: '0.25rem' }}>
              <Icons.Filter size={12} style={{ marginRight: '0.25rem' }}/> Filters:
            </span>
            {['All', 'Software Dev', 'Design', 'Data / AI', 'Business', 'Marketing'].map(cat => {
              const isSelected = searchQuery === cat || (cat === 'All' && !searchQuery);
              return (
                <button 
                  key={cat}
                  onClick={() => {
                    setSearchQuery(cat === 'All' ? '' : cat);
                    setSearchAttempted(cat !== 'All'); // Trigger search UI if not all
                  }}
                  style={{ 
                    padding: '0.3rem 0.8rem', 
                    fontSize: '0.75rem', 
                    borderRadius: '999px', 
                    border: isSelected ? '1px solid #7c3aed' : '1px solid var(--border)', 
                    background: isSelected ? 'rgba(124, 58, 237, 0.1)' : 'var(--surface-card)', 
                    color: isSelected ? '#7c3aed' : 'var(--text)', 
                    fontWeight: '600',
                    transition: 'all 0.2s'
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Skeleton loaders */}
          {loadingCourses && (
            <div className="ait-skeleton-list">
              {[1, 2, 3].map(i => <div key={i} className="ait-skeleton" />)}
            </div>
          )}

          {/* Global Search Results */}
          {searchAttempted && globalSearchResults && globalSearchResults.length > 0 && (
            <div className="ait-global-results" style={{ marginBottom: '2rem' }}>
              <div className="ait-course-list">
                {globalSearchResults.map(course => (
                  <div key={course.id} className="ait-course-card">
                    <div className="ait-course-icon-wrap" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                      <Icons.Globe size={20} />
                    </div>
                    <div className="ait-course-body">
                      <div className="ait-course-title">
                        {course.fullContent?.courseTitle || course.topic || course.title}
                      </div>
                      <div className="ait-course-badges">
                        <span className="ait-meta-badge">{course.category || 'Global Database'}</span>
                        {course.fullContent?.modules?.length > 0 && (
                          <span className="ait-meta-badge">{course.fullContent.modules.length} modules</span>
                        )}
                      </div>
                    </div>
                    <button 
                      className="ait-preview-btn"
                      onClick={() => setPreviewCourse(course)}
                      style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', borderRadius: '8px', background: 'var(--primary)', color: 'white' }}
                    >
                      View Outline
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state & AI Fallback */}
          {(!searchAttempted && !loadingCourses && filteredCourses.length === 0 && (!globalSearchResults || globalSearchResults.length === 0)) ? (
            <div className="ait-empty">
              <Icons.GraduationCap size={44} style={{ marginBottom: '1rem', opacity: 0.35 }} />
              <div className="ait-empty-title">
                Find your next topic
              </div>
              <div style={{ fontSize: '0.85rem' }}>
                Search above to find courses or request a new AI-generated course.
              </div>
            </div>
          ) : (searchAttempted && (!globalSearchResults || globalSearchResults.length === 0) && filteredCourses.length === 0) ? (
            <div className="ait-empty">
              <Icons.Sparkles size={44} style={{ marginBottom: '1rem', color: '#7c3aed' }} />
              <div className="ait-empty-title">
                Course not found
              </div>
              <div style={{ fontSize: '0.9rem', marginBottom: '1.5rem', maxWidth: '400px', color: '#94a3b8', lineHeight: '1.5' }}>
                Can’t find the course you need? Request it and we’ll review it for addition to the platform.
              </div>
              {courseRequested ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: '500' }}>
                  <Icons.CheckCircle size={18} /> Request Sent Successfully!
                </div>
              ) : (
                <button 
                  className="ait-generate-btn" 
                  onClick={handleOpenRequestModal}
                  disabled={requestLoading}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#7c3aed', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '12px', fontWeight: '500', opacity: requestLoading ? 0.7 : 1 }}
                >
                  {requestLoading ? <Icons.Loader2 size={18} className="animate-spin" /> : <Icons.Send size={18} />} 
                  {requestLoading ? 'Opening...' : 'Request Course'}
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>
      {/* ── COURSE PREVIEW MODAL ─────────────────────────────────────────── */}
      <AnimatePresence>
        {previewCourse && (
          <motion.div 
            className="ait-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCourse(null)}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}
          >
            <motion.div 
              className="ait-modal-content"
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '600px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>Course Outline</h2>
                <button onClick={() => setPreviewCourse(null)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.5rem' }}>
                  <Icons.X size={20} />
                </button>
              </div>

              <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#334155', marginBottom: '0.5rem' }}>
                  {previewCourse.fullContent?.courseTitle || previewCourse.topic || previewCourse.title}
                </h3>
                
                <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {previewCourse.fullContent?.modules?.map((module, mIdx) => (
                    <div key={mIdx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                      <div style={{ padding: '0.75rem 1rem', background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', fontWeight: '500', color: '#334155' }}>
                        Module {mIdx + 1}: {module.title}
                      </div>
                      <div style={{ padding: '0.5rem 0' }}>
                        {module.lessons?.map((lesson, lIdx) => (
                          <div key={lIdx} style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#475569', fontSize: '0.9rem' }}>
                            <Icons.PlayCircle size={14} style={{ color: '#3b82f6' }} />
                            {lesson.title}
                          </div>
                        ))}
                        {(!module.lessons || module.lessons.length === 0) && (
                          <div style={{ padding: '0.5rem 1rem', color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>
                            No lessons published in this module yet.
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {(!previewCourse.fullContent?.modules || previewCourse.fullContent.modules.length === 0) && (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                      This course doesn't have any published modules yet.
                    </div>
                  )}
                </div>
              </div>

              <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '1rem', background: '#f8fafc' }}>
                <button 
                  onClick={() => setPreviewCourse(null)}
                  style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', color: '#475569', fontWeight: '500' }}
                >
                  Close
                </button>
                <button 
                  onClick={() => alert("Enrollment functionality goes here!")}
                  style={{ padding: '0.5rem 1.5rem', borderRadius: '8px', border: 'none', background: '#3b82f6', color: 'white', fontWeight: '500' }}
                >
                  Enroll Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── COURSE REQUEST MODAL ─────────────────────────────────────────── */}
      <AnimatePresence>
        {showRequestModal && (
          <motion.div 
            className="ait-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowRequestModal(false)}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '1rem', backdropFilter: 'blur(4px)' }}
          >
            <motion.div 
              className="ait-modal-content"
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              style={{ background: '#1e293b', borderRadius: '16px', width: '100%', maxWidth: '500px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #334155', color: 'white' }}
            >
              <div style={{ padding: '1.5rem', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Icons.Send size={20} className="text-blue-400" />
                  Request a Course
                </h2>
                <button onClick={() => setShowRequestModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '0.5rem' }}>
                  <Icons.X size={20} />
                </button>
              </div>

              <form onSubmit={handleRequestCourse} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginBottom: '0.5rem', lineHeight: '1.5' }}>
                    Can’t find the course you need? Request it and we’ll review it for addition to the platform.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>Topic / Course Title *</label>
                    <input 
                      required
                      type="text" 
                      value={requestForm.title}
                      onChange={e => setRequestForm({...requestForm, title: e.target.value})}
                      placeholder="e.g. Advanced Rust Programming"
                      style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: 'white', fontSize: '0.95rem' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                      <label style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>Category *</label>
                      <select 
                        required
                        value={requestForm.category}
                        onChange={e => setRequestForm({...requestForm, category: e.target.value})}
                        style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: 'white', fontSize: '0.95rem' }}
                      >
                        <option value="">Select...</option>
                        <option value="Programming">Programming</option>
                        <option value="Design">Design</option>
                        <option value="Business">Business</option>
                        <option value="Data Science">Data Science</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                      <label style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>Skill Level *</label>
                      <select 
                        required
                        value={requestForm.skillLevel}
                        onChange={e => setRequestForm({...requestForm, skillLevel: e.target.value})}
                        style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: 'white', fontSize: '0.95rem' }}
                      >
                        <option value="">Select...</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>What do you want to learn? *</label>
                    <textarea 
                      required
                      value={requestForm.learningGoal}
                      onChange={e => setRequestForm({...requestForm, learningGoal: e.target.value})}
                      placeholder="List the specific skills or outcomes you're looking for..."
                      rows={3}
                      style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: 'white', fontSize: '0.95rem', resize: 'none' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>Purpose / Deadline (Optional)</label>
                    <input 
                      type="text" 
                      value={requestForm.purpose}
                      onChange={e => setRequestForm({...requestForm, purpose: e.target.value})}
                      placeholder="e.g. For an upcoming project in 2 weeks"
                      style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: 'white', fontSize: '0.95rem' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>Additional Notes (Optional)</label>
                    <textarea 
                      value={requestForm.notes}
                      onChange={e => setRequestForm({...requestForm, notes: e.target.value})}
                      placeholder="Any preferred framework or specific use-cases?"
                      rows={2}
                      style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: 'white', fontSize: '0.95rem', resize: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid #334155', display: 'flex', justifyContent: 'flex-end', gap: '1rem', background: '#0f172a' }}>
                  <button 
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    disabled={requestLoading}
                    style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: '1px solid #475569', background: 'transparent', color: '#cbd5e1', fontWeight: '500', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={requestLoading}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.5rem', borderRadius: '8px', border: 'none', background: '#3b82f6', color: 'white', fontWeight: '500', cursor: requestLoading ? 'not-allowed' : 'pointer', opacity: requestLoading ? 0.7 : 1 }}
                  >
                    {requestLoading && <Icons.Loader2 size={16} className="animate-spin" />}
                    {requestLoading ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
