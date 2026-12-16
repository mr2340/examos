import { useState, useEffect } from 'react';
import { 
  BookOpen, Users, ClipboardCheck, Calendar, Settings, LogOut, 
  LayoutDashboard, MessageCircle, Star, Plus, Edit2, Trash2, 
  Search, Filter, PlayCircle, Menu, X, ArrowLeft, Send, CheckCircle, 
  TrendingUp, Award, AwardIcon, CheckSquare, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useAlert } from '../../hooks/useAlert';
import { useTheme } from '../../context/ThemeContext';
import { adminService } from '../../services/adminService';
import CurriculumBuilder from '../Admin/views/CourseBuilder/CurriculumBuilder';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import GlassTable from '../../components/ui/GlassTable';
import GlassModal from '../../components/ui/GlassModal';

const InstructorPanel = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { logout, token, user } = useAuth();
  const { showConfirm } = useAlert();
  const { theme } = useTheme();

  const handleLogout = () => {
    showConfirm('Ready to leave?', 'Are you sure you want to log out of the instructor portal?', logout, 'warning', 'Yes, Log Out', 'Cancel');
  };
  
  // Responsive sidebar toggler for mobile screens
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Courses state
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [editingCourseDetailsId, setEditingCourseDetailsId] = useState(null);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [submittingCourse, setSubmittingCourse] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  
  // Course form details state
  const [courseFormData, setCourseFormData] = useState({
    title: '',
    subtitle: '',
    category: '',
    level: 'All Levels',
    duration: '',
    price: '',
    description: '',
    thumbnail: '',
    learningOutcomes: []
  });

  // Students Directory State
  const [studentSearch, setStudentSearch] = useState('');
  const [students, setStudents] = useState([
    { id: 1, name: 'John Doe', email: 'john@gmail.com', course: 'Full-Stack Web Engineering', progress: 85, enrolledAt: '2026-05-10' },
    { id: 2, name: 'Alice Smith', email: 'alice@yahoo.com', course: 'UI/UX Design Masterclass', progress: 60, enrolledAt: '2026-05-12' },
    { id: 3, name: 'Bob Johnson', email: 'bob@gmail.com', course: 'Full-Stack Web Engineering', progress: 40, enrolledAt: '2026-05-18' },
    { id: 4, name: 'Emily Davis', email: 'emily@outlook.com', course: 'AI React Companion', progress: 95, enrolledAt: '2026-05-20' },
    { id: 5, name: 'Michael Brown', email: 'michael@gmail.com', course: 'Full-Stack Web Engineering', progress: 15, enrolledAt: '2026-05-25' }
  ]);

  // Assignments & Grading State
  const [assignments, setAssignments] = useState([
    { id: 101, studentName: 'John Doe', courseName: 'Full-Stack Web Engineering', title: 'Task 4: Next.js API Routes & Webhook handling', submittedDate: '2026-06-02', status: 'Pending', submissionUrl: '#', codeSnippet: '// Webhook listener\nexport async function POST(req) {\n  const sig = req.headers.get("x-signature");\n  const payload = await req.json();\n  if (verify(payload, sig)) {\n    return Response.json({ received: true });\n  }\n  return new Response("Invalid signature", { status: 400 });\n}' },
    { id: 102, studentName: 'Alice Smith', courseName: 'UI/UX Design Masterclass', title: 'Figma Auto Layout Principles', submittedDate: '2026-06-03', status: 'Pending', submissionUrl: '#', codeSnippet: '/* Layout specifications: \n- Frame Direction: Horizontal\n- Gap between items: 16px\n- Horizontal Padding: 24px\n- Vertical Padding: 12px\n- Sizing: Fill Container */' },
    { id: 103, studentName: 'Bob Johnson', courseName: 'Full-Stack Web Engineering', title: 'Task 2: MongoDB Models schema design', submittedDate: '2026-05-30', status: 'Graded', grade: '90/100', feedback: 'Great schema mapping. Excellent indexing choices.' }
  ]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [gradingScore, setGradingScore] = useState(90);
  const [gradingFeedback, setGradingFeedback] = useState('');

  // Class Schedule State
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [upcomingClasses, setUpcomingClasses] = useState([
    { id: 201, title: 'Weekly Q&A: Advanced Routing', course: 'Full-Stack Web Engineering', date: '2026-06-06', time: '18:00', meetUrl: 'https://meet.google.com/abc-defg-hij' },
    { id: 202, title: 'Portfolio Review & Ideation Panel', course: 'UI/UX Design Masterclass', date: '2026-06-08', time: '15:00', meetUrl: 'https://zoom.us/j/123456789' }
  ]);
  const [newClassForm, setNewClassForm] = useState({ title: '', course: 'Full-Stack Web Engineering', date: '', time: '', meetUrl: '' });

  // Reviews Feedback State
  const reviews = [
    { id: 1, studentName: 'Emily Davis', courseName: 'AI React Companion', stars: 5, comment: 'This is the absolute best course on React. The AI tutor companion is incredibly fast and helped me compile and debug code instantly!', date: '2026-06-01' },
    { id: 2, studentName: 'John Doe', courseName: 'Full-Stack Web Engineering', stars: 5, comment: 'Highly demanding but highly rewarding curriculum. The backend API designs are enterprise-grade.', date: '2026-05-28' },
    { id: 3, studentName: 'Alice Smith', courseName: 'UI/UX Design Masterclass', stars: 4, comment: 'Excellent focus on components design and structural layout rules. Very clear feedback from Coach Smith.', date: '2026-05-25' }
  ];

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      const data = await adminService.getCourses();
      setCourses(data.data?.courses || data.courses || []);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCourseFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleOutcomeChange = (index, value) => {
    const newOutcomes = [...courseFormData.learningOutcomes];
    newOutcomes[index] = value;
    setCourseFormData({ ...courseFormData, learningOutcomes: newOutcomes });
  };

  const addOutcome = () => setCourseFormData({ ...courseFormData, learningOutcomes: [...courseFormData.learningOutcomes, ''] });
  const removeOutcome = (index) => setCourseFormData({ ...courseFormData, learningOutcomes: courseFormData.learningOutcomes.filter((_, i) => i !== index) });

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmittingCourse(true);
      if (editingCourseDetailsId) {
        await adminService.updateCourse(editingCourseDetailsId, courseFormData);
        setEditingCourseDetailsId(null);
      } else {
        await adminService.createCourse(courseFormData);
      }
      setIsCourseModalOpen(false);
      setCourseFormData({ title: '', subtitle: '', category: '', level: 'All Levels', duration: '', price: '', description: '', thumbnail: '', learningOutcomes: [] });
      await fetchCourses(); 
    } catch (err) {
      console.error('Failed to save course:', err);
      alert('Failed to save course');
    } finally {
      setSubmittingCourse(false);
    }
  };

  const togglePublish = async (courseId, currentStatus) => {
    try {
      await adminService.updateCourse(courseId, { isPublished: !currentStatus });
      await fetchCourses();
    } catch (err) {
      console.error('Failed to toggle status:', err);
    }
  };

  const handleGradeSubmission = (e) => {
    e.preventDefault();
    setAssignments(prev => prev.map(a => {
      if (a.id === selectedSubmission.id) {
        return { ...a, status: 'Graded', grade: `${gradingScore}/100`, feedback: gradingFeedback };
      }
      return a;
    }));
    setSelectedSubmission(null);
    setGradingFeedback('');
  };

  const handleScheduleClass = (e) => {
    e.preventDefault();
    setUpcomingClasses(prev => [
      ...prev,
      {
        id: Date.now(),
        ...newClassForm
      }
    ]);
    setShowScheduleModal(false);
    setNewClassForm({ title: '', course: 'Full-Stack Web Engineering', date: '', time: '', meetUrl: '' });
  };

  const menuItems = [
    { id: 'overview', label: 'Instructor Hub', icon: LayoutDashboard },
    { id: 'my-courses', label: 'My Courses', icon: BookOpen },
    { id: 'students', label: 'My Students', icon: Users },
    { id: 'grading', label: 'Assignments', icon: ClipboardCheck },
    { id: 'schedule', label: 'Class Schedule', icon: Calendar },
    { id: 'feedback', label: 'Student Reviews', icon: Star },
  ];

  // SVG Chart points calculations
  const chartPoints = "15,80 75,55 135,68 195,30 255,95 315,10 375,40";
  const pointsArray = [
    { x: 15, y: 80, val: 'Mon', num: '₦15k' },
    { x: 75, y: 55, val: 'Tue', num: '₦35k' },
    { x: 135, y: 68, val: 'Wed', num: '₦20k' },
    { x: 195, y: 30, val: 'Thu', num: '₦60k' },
    { x: 255, y: 95, val: 'Fri', num: '₦10k' },
    { x: 315, y: 10, val: 'Sat', num: '₦95k' },
    { x: 375, y: 40, val: 'Sun', num: '₦80k' }
  ];
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Filters
  const filteredCourses = courses.filter(c => 
    c.title?.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.course.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const pendingAssignmentsCount = assignments.filter(a => a.status === 'Pending').length;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-200 font-sans relative">
      {/* Premium Purple Glow ambient backgrounds */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[-15%] right-[-10%] w-[600px] h-[600px] bg-fuchsia-600/10 rounded-full blur-[160px]"></div>
        <div className="absolute top-[40%] left-[50%] w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950/80 backdrop-blur-xl border-r border-purple-500/10 p-6 flex flex-col justify-between transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <div className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 text-transparent bg-clip-text">GHD</span>
              <span className="text-purple-300/60 text-xs font-bold tracking-widest">INSTRUCTOR</span>
            </div>
            <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setIsSidebarOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <nav className="flex flex-col gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsSidebarOpen(false);
                    if (item.id === 'my-courses') {
                      setEditingCourseId(null);
                    }
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    activeTab === item.id 
                      ? 'bg-purple-600 text-white font-bold shadow-lg shadow-purple-600/35 border border-purple-400/20' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {item.id === 'grading' && pendingAssignmentsCount > 0 && (
                    <span className="ml-auto bg-purple-500 text-white text-xs font-extrabold px-2 py-0.5 rounded-full">
                      {pendingAssignmentsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-4">
          <div className="p-3 bg-purple-950/20 rounded-xl border border-purple-500/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-lg">
              TS
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Prof. GHD Expert</div>
              <div className="text-xs text-purple-400/60 font-medium">Senior Instructor</div>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold border border-red-500/20 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 border-b border-purple-500/10 px-4 md:px-8 flex items-center justify-between bg-slate-950/40 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 text-slate-400 hover:bg-white/5 rounded-lg" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-bold text-white tracking-wide">
              {menuItems.find(i => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/25 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span>
              Live Session
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {/* Tab View: Overview */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Grid Stats */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Enrolled', value: '452 Students', icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                      { label: 'Average Rating', value: '4.9 / 5.0', icon: Star, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                      { label: 'Pending Grading', value: `${pendingAssignmentsCount} Projects`, icon: ClipboardCheck, color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/10' },
                      { label: 'Scheduled Classes', value: `${upcomingClasses.length} Sessions`, icon: Calendar, color: 'text-indigo-400', bg: 'bg-indigo-500/10' }
                    ].map((stat, idx) => (
                      <GlassCard key={idx} delay={idx * 0.05} className="p-5 flex items-center gap-4 border-purple-500/10 bg-slate-900/60">
                        <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                          <stat.icon size={22} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
                          <p className="text-lg font-bold text-white mt-0.5">{stat.value}</p>
                        </div>
                      </GlassCard>
                    ))}
                  </div>

                  {/* Visual SVG Analytics Chart & Activity Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* SVG Chart */}
                    <GlassCard delay={0.2} className="lg:col-span-2 p-6 flex flex-col justify-between border-purple-500/10 bg-slate-900/60">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-white">Earnings & Interactive Metrics</h3>
                          <p className="text-xs text-slate-400">Week-by-week platform performance metrics</p>
                        </div>
                        <span className="flex items-center gap-1 text-xs text-purple-400 font-semibold bg-purple-500/10 px-2 py-0.5 rounded-full">
                          <TrendingUp size={12} /> +12% Growth
                        </span>
                      </div>

                      <div className="relative h-48 w-full flex items-end">
                        <svg className="w-full h-full" viewBox="0 0 400 110" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#a855f7" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                          <path 
                            d={`M 15 110 L ${chartPoints} L 375 110 Z`} 
                            fill="url(#chartGrad)" 
                          />
                          <polyline 
                            fill="none" 
                            stroke="#a855f7" 
                            strokeWidth="2.5" 
                            points={chartPoints} 
                          />
                          {pointsArray.map((pt, idx) => (
                            <circle
                              key={idx}
                              cx={pt.x}
                              cy={pt.y}
                              r={hoveredPoint === idx ? 6 : 4}
                              className="fill-slate-950 stroke-purple-500 cursor-pointer transition-all"
                              strokeWidth="2"
                              onMouseEnter={() => setHoveredPoint(idx)}
                              onMouseLeave={() => setHoveredPoint(null)}
                            />
                          ))}
                        </svg>

                        {/* Interactive Point Tooltip Overlay */}
                        {hoveredPoint !== null && (
                          <div 
                            className="absolute bg-slate-950 text-white text-xs px-2.5 py-1.5 rounded-lg border border-purple-500/20 pointer-events-none shadow-xl"
                            style={{
                              left: `${(pointsArray[hoveredPoint].x / 400) * 100}%`,
                              bottom: `${110 - pointsArray[hoveredPoint].y + 10}px`,
                              transform: 'translateX(-50%)'
                            }}
                          >
                            <span className="font-extrabold text-purple-400">{pointsArray[hoveredPoint].num}</span>
                            <span className="block text-[9px] text-slate-400 mt-0.5">{pointsArray[hoveredPoint].val} activity spike</span>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between text-[10px] text-slate-400 mt-2 px-2">
                        {pointsArray.map((pt, idx) => (
                          <span key={idx} className="font-medium">{pt.val}</span>
                        ))}
                      </div>
                    </GlassCard>

                    {/* Quick activity logs */}
                    <GlassCard delay={0.25} className="p-6 flex flex-col border-purple-500/10 bg-slate-900/60">
                      <h3 className="font-bold text-white mb-4">Latest Student Events</h3>
                      <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1">
                        {[
                          { name: 'John Doe', action: 'Submitted task 4', time: '10m ago', course: 'Full-Stack Web' },
                          { name: 'Alice Smith', action: 'Started Quiz: Layout grids', time: '1h ago', course: 'UI/UX Design' },
                          { name: 'Emily Davis', action: 'Finished final course exam', time: '3h ago', course: 'AI React Companion' },
                        ].map((act, idx) => (
                          <div key={idx} className="flex gap-3 text-xs border-b border-white/5 pb-3 last:border-0 last:pb-0">
                            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold">
                              {act.name[0]}
                            </div>
                            <div className="flex-1">
                              <p className="text-slate-200">
                                <span className="font-semibold">{act.name}</span> {act.action}
                              </p>
                              <span className="text-[10px] text-slate-400 block mt-0.5">{act.course} • {act.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </GlassCard>
                  </div>
                </div>
              )}

              {/* Tab View: Courses */}
              {activeTab === 'my-courses' && (
                <div className="space-y-6">
                  {editingCourseId ? (
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setEditingCourseId(null)}
                          className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 transition-colors"
                        >
                          <ArrowLeft size={16} />
                        </button>
                        <div>
                          <h2 className="text-xl font-bold text-white">
                            Editing Curriculum: {courses.find(c => c._id === editingCourseId)?.title}
                          </h2>
                          <p className="text-xs text-slate-400">Construct modules, lessons, and sequence assignments.</p>
                        </div>
                      </div>
                      <GlassCard className="p-6 border-purple-500/10 bg-slate-900/60">
                        <CurriculumBuilder 
                          course={courses.find(c => c._id === editingCourseId)} 
                          onUpdate={fetchCourses} 
                        />
                      </GlassCard>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <h2 className="text-xl font-bold text-white">Manage Course Catalog</h2>
                          <p className="text-xs text-slate-400">Launch courses, edit pricing, and configure syllabuses.</p>
                        </div>
                        <GlassButton 
                          icon={Plus} 
                          onClick={() => {
                            setEditingCourseDetailsId(null);
                            setCourseFormData({ title: '', subtitle: '', category: '', level: 'All Levels', duration: '', price: '', description: '', thumbnail: '', learningOutcomes: [] });
                            setIsCourseModalOpen(true);
                          }}
                          className="bg-purple-600 hover:bg-purple-500 text-white border-purple-400/20"
                        >
                          Create Course
                        </GlassButton>
                      </div>

                      <GlassCard className="p-6 border-purple-500/10 bg-slate-900/60">
                        <div className="relative w-full sm:w-72 mb-6">
                          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input 
                            type="text" 
                            placeholder="Search courses..." 
                            value={courseSearch}
                            onChange={(e) => setCourseSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-black/20 border border-purple-500/10 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                          />
                        </div>

                        {loadingCourses ? (
                          <div className="py-12 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div></div>
                        ) : (
                          <GlassTable 
                            columns={[
                              { header: 'Thumbnail', accessor: 'image', cell: (row) => (
                                <div className="w-12 h-8 rounded-lg overflow-hidden bg-slate-800/20 border border-purple-500/10">
                                  <img src={row.image || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&q=80'} className="w-full h-full object-cover" />
                                </div>
                              )},
                              { header: 'Title', accessor: 'title', cell: (row) => (
                                <div>
                                  <div className="font-semibold text-white">{row.title}</div>
                                  <div className="text-[10px] text-slate-400">{row.category} • {row.level}</div>
                                </div>
                              )},
                              { header: 'Price', accessor: 'price', cell: (row) => <span className="font-mono text-xs text-purple-300">₦{row.price || 0}</span> },
                              { header: 'Students', accessor: 'students', cell: (row) => <span>{row.enrollments?.length || 0}</span> },
                              { header: 'Status', accessor: 'isPublished', cell: (row) => (
                                <button 
                                  onClick={() => togglePublish(row._id, row.isPublished)}
                                  className={`px-2.5 py-0.5 text-[10px] font-semibold rounded-full border transition-all ${
                                    row.isPublished ? 'bg-purple-500/15 text-purple-400 border-purple-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'
                                  }`}
                                >
                                  {row.isPublished ? 'Active' : 'Draft'}
                                </button>
                              )},
                              { header: 'Actions', accessor: 'actions', cell: (row) => (
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => {
                                      setCourseFormData({
                                        title: row.title || '',
                                        subtitle: row.subtitle || '',
                                        category: row.category || '',
                                        level: row.level || 'All Levels',
                                        duration: row.duration || '',
                                        price: row.price || '',
                                        description: row.description || '',
                                        thumbnail: row.image || '',
                                        learningOutcomes: row.learningOutcomes || []
                                      });
                                      setEditingCourseDetailsId(row._id);
                                      setIsCourseModalOpen(true);
                                    }}
                                    className="p-1.5 hover:bg-purple-500/20 text-purple-300 hover:text-purple-100 rounded-lg transition-colors"
                                    title="Edit details"
                                  >
                                    <Edit2 size={16} />
                                  </button>
                                  <button 
                                    onClick={() => setEditingCourseId(row._id)}
                                    className="p-1.5 hover:bg-indigo-500/20 text-indigo-300 hover:text-indigo-100 rounded-lg transition-colors"
                                    title="Build Curriculum"
                                  >
                                    <PlayCircle size={16} />
                                  </button>
                                </div>
                              )}
                            ]} 
                            data={filteredCourses} 
                          />
                        )}
                      </GlassCard>
                    </>
                  )}
                </div>
              )}

              {/* Tab View: Students Directory */}
              {activeTab === 'students' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white">Active Students Registry</h2>
                    <p className="text-xs text-slate-400">Track study course progress and syllabus completions.</p>
                  </div>

                  <GlassCard className="p-6 border-purple-500/10 bg-slate-900/60">
                    <div className="relative w-full sm:w-72 mb-6">
                      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Search student or course..." 
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-black/20 border border-purple-500/10 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                    </div>

                    <GlassTable 
                      columns={[
                        { header: 'Student Name', accessor: 'name', cell: (row) => (
                          <div>
                            <div className="font-semibold text-white">{row.name}</div>
                            <div className="text-[10px] text-slate-400">{row.email}</div>
                          </div>
                        )},
                        { header: 'Enrolled Course', accessor: 'course', cell: (row) => <span className="text-xs text-slate-300">{row.course}</span> },
                        { header: 'Progress', accessor: 'progress', cell: (row) => (
                          <div className="w-full max-w-[120px] flex items-center gap-2">
                            <div className="flex-1 bg-white/10 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${row.progress}%` }}></div>
                            </div>
                            <span className="text-[10px] font-bold text-white">{row.progress}%</span>
                          </div>
                        )},
                        { header: 'Enrolled Date', accessor: 'enrolledAt', cell: (row) => <span className="text-xs text-slate-400">{row.enrolledAt}</span> },
                        { header: 'Actions', accessor: 'id', cell: (row) => (
                          <a 
                            href={`mailto:${row.email}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/25 text-xs font-semibold rounded-lg hover:bg-purple-600 hover:text-white transition-colors"
                          >
                            <Send size={12} /> Contact
                          </a>
                        )}
                      ]} 
                      data={filteredStudents} 
                    />
                  </GlassCard>
                </div>
              )}

              {/* Tab View: Assignments Grading Hub */}
              {activeTab === 'grading' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white">Assignments Center</h2>
                    <p className="text-xs text-slate-400">Evaluate practical task submissions and submit structured feedback.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Submission List */}
                    <div className="lg:col-span-2 space-y-4">
                      {assignments.map(asg => (
                        <GlassCard 
                          key={asg.id} 
                          className={`p-5 border border-purple-500/10 bg-slate-900/60 transition-all cursor-pointer ${
                            selectedSubmission?.id === asg.id ? 'border-purple-500/50 bg-purple-500/[0.02]' : 'hover:border-purple-500/20'
                          }`}
                          onClick={() => {
                            if (asg.status === 'Pending') {
                              setSelectedSubmission(asg);
                              setGradingScore(90);
                            }
                          }}
                        >
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-bold text-white text-sm">{asg.studentName}</h3>
                                <span className="text-[10px] text-slate-400">• {asg.submittedDate}</span>
                              </div>
                              <p className="text-xs font-semibold text-purple-400 mt-1">{asg.courseName}</p>
                              <p className="text-xs text-slate-300 mt-2 font-mono bg-black/30 p-2 rounded-lg">{asg.title}</p>
                            </div>

                            <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                              asg.status === 'Graded' 
                                ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' 
                                : 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse'
                            }`}>
                              {asg.status} {asg.grade ? `(${asg.grade})` : ''}
                            </span>
                          </div>

                          {asg.status === 'Graded' && (
                            <div className="mt-4 pt-4 border-t border-white/5 text-xs text-slate-300">
                              <span className="font-bold text-purple-300">Instructor Feedback: </span>
                              <span className="text-slate-400">{asg.feedback}</span>
                            </div>
                          )}
                        </GlassCard>
                      ))}
                    </div>

                    {/* Grading Form Panel */}
                    <div>
                      {selectedSubmission ? (
                        <GlassCard className="p-6 sticky top-4 space-y-4 border-purple-500/10 bg-slate-900/60">
                          <h3 className="font-bold text-white text-sm">Grading Canvas</h3>
                          <div className="text-xs bg-black/30 p-3 rounded-lg border border-white/5 space-y-2">
                            <div>
                              <span className="text-slate-400 block">Student</span>
                              <span className="font-semibold text-white">{selectedSubmission.studentName}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">Assignment</span>
                              <span className="font-semibold text-white">{selectedSubmission.title}</span>
                            </div>
                          </div>

                          {selectedSubmission.codeSnippet && (
                            <div className="space-y-1">
                              <span className="text-xs text-slate-400 font-medium">Code Submission Preview</span>
                              <pre className="text-[10px] font-mono bg-slate-950 text-slate-300 p-3 rounded-lg overflow-x-auto max-h-48 border border-white/5">
                                <code>{selectedSubmission.codeSnippet}</code>
                              </pre>
                            </div>
                          )}

                          <form onSubmit={handleGradeSubmission} className="space-y-4">
                            <div>
                              <label className="flex justify-between text-xs font-semibold text-slate-400 mb-1">
                                <span>Assign Score</span>
                                <span className="font-mono text-purple-400 font-bold">{gradingScore} / 100</span>
                              </label>
                              <input 
                                type="range" 
                                min="50" 
                                max="100" 
                                value={gradingScore}
                                onChange={(e) => setGradingScore(parseInt(e.target.value))}
                                className="w-full accent-purple-500" 
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-400 mb-1">Feedback Comments</label>
                              <textarea 
                                required
                                value={gradingFeedback}
                                onChange={(e) => setGradingFeedback(e.target.value)}
                                className="w-full h-24 bg-black/20 border border-purple-500/15 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none" 
                                placeholder="Write constructive feedback notes..."
                              />
                            </div>

                            <button 
                              type="submit" 
                              className="w-full py-2 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/10 hover:bg-purple-500 transition-colors"
                            >
                              Submit Evaluation
                            </button>
                          </form>
                        </GlassCard>
                      ) : (
                        <GlassCard className="p-6 text-center text-xs text-slate-400 flex flex-col items-center justify-center py-12 border-purple-500/10 bg-slate-900/60">
                          <CheckCircle className="w-8 h-8 text-purple-400/60 mb-2" />
                          <p className="font-bold text-white">Ready to evaluate?</p>
                          <p className="mt-1">Select any pending assignment on the left to grade code and submit feedback.</p>
                        </GlassCard>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab View: Class Schedule */}
              {activeTab === 'schedule' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-bold text-white">Class Schedule & Lives</h2>
                      <p className="text-xs text-slate-400">Schedule meetings, track upcoming live streams, and link Zoom rooms.</p>
                    </div>
                    <GlassButton 
                      icon={Plus} 
                      onClick={() => setShowScheduleModal(true)}
                      className="bg-purple-600 hover:bg-purple-500 text-white border-purple-400/20"
                    >
                      Schedule Session
                    </GlassButton>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Events List */}
                    <div className="lg:col-span-2 space-y-4">
                      {upcomingClasses.map(cls => (
                        <GlassCard key={cls.id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-purple-500/10 bg-slate-900/60">
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
                              <Calendar size={22} />
                            </div>
                            <div>
                              <h3 className="font-bold text-sm text-white">{cls.title}</h3>
                              <p className="text-xs text-slate-400 mt-0.5">{cls.course}</p>
                              <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400 font-mono">
                                <span>Date: {cls.date}</span>
                                <span>Time: {cls.time}</span>
                              </div>
                            </div>
                          </div>

                          <a 
                            href={cls.meetUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="px-4 py-2 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-md hover:bg-purple-500 transition-colors inline-block text-center border border-purple-500/25"
                          >
                            Launch Zoom/Meet
                          </a>
                        </GlassCard>
                      ))}
                    </div>

                    {/* Quick schedule analytics card */}
                    <GlassCard className="p-6 space-y-4 border-purple-500/10 bg-slate-900/60">
                      <h3 className="font-bold text-white text-sm">Instructor Agenda Insights</h3>
                      <div className="space-y-3 text-xs">
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-slate-400">Next Scheduled Class</span>
                          <span className="font-bold text-purple-400">Tomorrow at 18:00</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-slate-400">Total Live Hours (Month)</span>
                          <span className="font-bold">14 hrs</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-slate-400">Avg. Attendance</span>
                          <span className="font-bold text-indigo-400">92%</span>
                        </div>
                      </div>
                    </GlassCard>
                  </div>
                </div>
              )}

              {/* Tab View: Student Reviews */}
              {activeTab === 'feedback' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white">Student Reviews & Ratings</h2>
                    <p className="text-xs text-slate-400">Listen to course feedback to refine lecture methodologies.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Stars Breakdowns */}
                    <GlassCard className="p-6 flex flex-col justify-center border-purple-500/10 bg-slate-900/60">
                      <div className="text-center mb-6">
                        <span className="text-5xl font-extrabold text-white">4.9</span>
                        <div className="flex justify-center gap-1 text-amber-400 my-2">
                          <Star size={18} fill="currentColor" />
                          <Star size={18} fill="currentColor" />
                          <Star size={18} fill="currentColor" />
                          <Star size={18} fill="currentColor" />
                          <Star size={18} fill="currentColor" />
                        </div>
                        <span className="text-xs text-slate-400">Course aggregate score (148 reviews)</span>
                      </div>

                      <div className="space-y-2">
                        {[
                          { star: 5, pct: '92%' },
                          { star: 4, pct: '6%' },
                          { star: 3, pct: '2%' },
                          { star: 2, pct: '0%' },
                          { star: 1, pct: '0%' }
                        ].map((row, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs">
                            <span className="w-3 text-slate-400">{row.star}</span>
                            <Star size={12} className="text-amber-400 fill-amber-400" />
                            <div className="flex-1 bg-white/10 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: row.pct }}></div>
                            </div>
                            <span className="w-8 text-right font-medium">{row.pct}</span>
                          </div>
                        ))}
                      </div>
                    </GlassCard>

                    {/* Review Feed */}
                    <div className="lg:col-span-2 space-y-4">
                      {reviews.map(rev => (
                        <GlassCard key={rev.id} className="p-5 space-y-3 border-purple-500/10 bg-slate-900/60">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <h3 className="font-bold text-sm text-white">{rev.studentName}</h3>
                              <p className="text-[10px] text-slate-400">{rev.courseName} • {rev.date}</p>
                            </div>
                            <div className="flex gap-0.5 text-amber-400">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star 
                                  key={i} 
                                  size={14} 
                                  fill={i < rev.stars ? "currentColor" : "none"} 
                                  className={i < rev.stars ? "" : "text-slate-600"} 
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed italic">"{rev.comment}"</p>
                        </GlassCard>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Modals: Course Details Editor */}
      <GlassModal 
        isOpen={isCourseModalOpen} 
        onClose={() => setIsCourseModalOpen(false)} 
        title={editingCourseDetailsId ? "Edit Course Parameters" : "Launch New Syllabus Course"}
      >
        <form onSubmit={handleCourseSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-2">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Course Title</label>
            <input 
              required 
              type="text" 
              name="title" 
              value={courseFormData.title} 
              onChange={handleInputChange} 
              className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
              placeholder="e.g. Fintech APIs & Webhooks Engineering" 
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Subtitle Overview</label>
            <input 
              type="text" 
              name="subtitle" 
              value={courseFormData.subtitle} 
              onChange={handleInputChange} 
              className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
              placeholder="Short catchy tagline..." 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Category</label>
              <input 
                type="text" 
                name="category" 
                value={courseFormData.category} 
                onChange={handleInputChange} 
                className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
                placeholder="e.g. Backend" 
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Price (₦)</label>
              <input 
                required 
                type="number" 
                name="price" 
                value={courseFormData.price} 
                onChange={handleInputChange} 
                className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
                placeholder="e.g. 75000" 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Audience Level</label>
              <select 
                name="level" 
                value={courseFormData.level} 
                onChange={handleInputChange} 
                className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
              >
                <option value="All Levels">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Duration Description</label>
              <input 
                type="text" 
                name="duration" 
                value={courseFormData.duration} 
                onChange={handleInputChange} 
                className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
                placeholder="e.g. 8 Weeks" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Thumbnail URL</label>
            <input 
              type="url" 
              name="thumbnail" 
              value={courseFormData.thumbnail} 
              onChange={handleInputChange} 
              className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
              placeholder="https://..." 
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Description Details</label>
            <textarea 
              required 
              name="description" 
              value={courseFormData.description} 
              onChange={handleInputChange} 
              className="w-full h-20 bg-black/40 border border-purple-500/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none" 
              placeholder="Full description specs..." 
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1 flex justify-between items-center">
              Learning Outcomes
              <button type="button" onClick={addOutcome} className="text-purple-400 hover:text-purple-300 text-[10px] font-bold">+ Add Outcome</button>
            </label>
            <div className="space-y-2">
              {courseFormData.learningOutcomes.map((outcome, idx) => (
                <div key={idx} className="flex gap-2">
                  <input 
                    type="text" 
                    value={outcome} 
                    onChange={(e) => handleOutcomeChange(idx, e.target.value)} 
                    className="flex-1 px-3 py-1.5 bg-black/40 border border-purple-500/10 rounded-lg text-xs text-white focus:outline-none" 
                    placeholder="Outcome..." 
                  />
                  <button type="button" onClick={() => removeOutcome(idx)} className="text-red-400 hover:text-red-300 p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setIsCourseModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">Cancel</button>
            <button type="submit" disabled={submittingCourse} className="px-4 py-2 bg-purple-600 text-white text-xs font-bold rounded-xl disabled:opacity-50 border border-purple-400/25">
              {submittingCourse ? 'Saving...' : 'Publish Course'}
            </button>
          </div>
        </form>
      </GlassModal>

      {/* Modals: Class Session Scheduler */}
      <GlassModal 
        isOpen={showScheduleModal} 
        onClose={() => setShowScheduleModal(false)} 
        title="Schedule Live Class Session"
      >
        <form onSubmit={handleScheduleClass} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Class Title</label>
            <input 
              required 
              type="text" 
              value={newClassForm.title}
              onChange={(e) => setNewClassForm({ ...newClassForm, title: e.target.value })}
              className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
              placeholder="e.g. Layout Optimization workshop" 
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Associated Course</label>
            <select
              value={newClassForm.course}
              onChange={(e) => setNewClassForm({ ...newClassForm, course: e.target.value })}
              className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
            >
              <option value="Full-Stack Web Engineering">Full-Stack Web Engineering</option>
              <option value="UI/UX Design Masterclass">UI/UX Design Masterclass</option>
              <option value="AI React Companion">AI React Companion</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Date</label>
              <input 
                required
                type="date"
                value={newClassForm.date}
                onChange={(e) => setNewClassForm({ ...newClassForm, date: e.target.value })}
                className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Time</label>
              <input 
                required
                type="time"
                value={newClassForm.time}
                onChange={(e) => setNewClassForm({ ...newClassForm, time: e.target.value })}
                className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Zoom / Google Meet URL</label>
            <input 
              required
              type="url"
              value={newClassForm.meetUrl}
              onChange={(e) => setNewClassForm({ ...newClassForm, meetUrl: e.target.value })}
              className="w-full px-4 py-2 bg-black/40 border border-purple-500/10 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500" 
              placeholder="https://zoom.us/..." 
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setShowScheduleModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 text-white text-xs font-bold rounded-xl border border-purple-400/25">Add Session</button>
          </div>
        </form>
      </GlassModal>

    </div>
  );
};

export default InstructorPanel;
