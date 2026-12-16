import React, { useState, useEffect, Suspense } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate, useParams } from 'react-router-dom';
import { useAuth, AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import { DialogProvider } from './components/ui/DialogProvider';
import CartDrawer from './components/CartDrawer';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TrustStats from './components/TrustStats';
import Footer from './components/Footer';

// Added Ecosystem Sections
import AIFeatures from './components/AIFeatures';
import AgencyBento from './components/AgencyBento';
import TechMarquee from './components/TechMarquee';
import IntegrationMarquee from './components/IntegrationMarquee';
import PricingSection from './components/PricingSection';
import TeamSection from './components/TeamSection';
import GlobalFootprint from './components/GlobalFootprint';
import EngineeringBlog from './components/EngineeringBlog';
// Global Interaction Overlays & Ambient Layers
import Chatbot from './components/Chatbot';
import BookingModal from './components/BookingModal';

// Dedicated Pages
import CoursesPage from './pages/CoursesPage';
import CurriculumPage from './pages/CurriculumPage';
import ProjectsPage from './pages/ProjectsPage';
import ServicesPage from './pages/ServicesPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ResetPassword from './pages/ResetPassword';
import VerifyPayment from './pages/VerifyPayment';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import ManifestoPage from './pages/ManifestoPage';
import PartnerPage from './pages/PartnerPage';
const AdminPanel = React.lazy(() => import('./pages/Admin/AdminPanel'));
const InstructorPanel = React.lazy(() => import('./pages/Instructor/InstructorPanel'));
const Dashboard = React.lazy(() => import('./pages/student/index.jsx')); 
const TutorWorkspace = React.lazy(() => import('./pages/student/TutorWorkspace'));
const CourseOverview = React.lazy(() => import('./pages/student/CourseOverview'));
const ExamOSRoutes = React.lazy(() => import('./pages/student/examos/ExamOSRoutes'));
import Stack from './components/Stack';
import CTA from './components/CTA';
import FAQ from './components/FAQ';

const ProtectedRoute = ({ children, roles }) => {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && user) {
     if (!roles.includes(user.role?.toLowerCase())) {
        return <Navigate to="/dashboard" replace />;
     }
  }
  return children;
};

const ResetPasswordWrapper = () => {
  const { token } = useParams();
  return <ResetPassword token={token} />;
};

function App() {
  const { user, token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract base page for conditional rendering of Navbar/Footer
  const path = location.pathname.split('/')[1] || 'home';
  const currentPage = path;

  // Real-Time SEO Page Header Syncer
  useEffect(() => {
    const titles = {
      home: "GHDcodes | Advanced Software Agency & High-Performance Academy",
      courses: "Intensive Tech Curriculum & Tuition | GHDcodes Academy",
      curriculum: "Explore Program Curriculum | GHDcodes Academy",
      projects: "Shipped Projects & High-Load Metrics | GHDcodes Showcase",
      services: "Enterprise Pod Allocations & Client Reviews | GHDcodes",
      about: "About Organization & Founding Leadership | GHDcodes",
      dashboard: "Student Portal | GHDcodes Academy",
      login: "Sign In | GHDcodes Student Portal",
      signup: "Join Academy | GHDcodes Student Registration",
      admin: "System Command Center | GHDcodes Admin",
      instructor: "Instructor Hub | GHDcodes Teaching Portal",
      tutor: "AI Tutor Workspace | GHDcodes"
    };

    document.title = titles[currentPage] || "GHDcodes | Advanced Software Agency";
  }, [currentPage]);

  // Handle hash fallback for existing links seamlessly transitioning
  useEffect(() => {
    if (window.location.hash) {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        navigate(`/${hash}`, { replace: true });
      }
    }
  }, [navigate]);

  const navigateTo = (page) => {
    navigate(page === 'home' ? '/' : `/${page}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Listen for navigatePage events dispatched by LoginPage, SignupPage, etc.
  useEffect(() => {
    const handleNavigatePage = (e) => navigateTo(e.detail);
    window.addEventListener('navigatePage', handleNavigatePage);
    return () => window.removeEventListener('navigatePage', handleNavigatePage);
  }, [navigate]);

  const hideNavAndFooter = ['dashboard', 'admin', 'instructor', 'tutor', 'academic'].includes(currentPage);
  const isAuthPage = ['login', 'signup', 'reset-password'].includes(currentPage);

  return (
    <ThemeProvider>
      <SocketProvider>
        <CartProvider>
          <DialogProvider>
            <div className="app">
            <CartDrawer />
            {!hideNavAndFooter && !isAuthPage && <Navbar currentPage={currentPage} navigateTo={navigateTo} />}

            <main>
              <Suspense fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#07040f]">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
                    <p className="text-zinc-500 text-xs font-black uppercase tracking-widest animate-pulse">Loading Platform...</p>
                  </div>
                </div>
              }>
                <Routes>
                  <Route path="/" element={
                  <>
                    <Hero navigateTo={navigateTo} />
                    <TechMarquee />
                    <TrustStats />
                    <AIFeatures />
                    <IntegrationMarquee />
                    <GlobalFootprint />
                    <AgencyBento />
                    <PricingSection />
                    <EngineeringBlog />
                    <TeamSection />
                    <FAQ />
                    <CTA navigateTo={navigateTo} />
                  </>
                } />
                <Route path="/courses" element={<CoursesPage navigateTo={navigateTo} />} />
                <Route path="/curriculum" element={<CurriculumPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/manifesto" element={<ManifestoPage />} />
                <Route path="/partner" element={<PartnerPage />} />
                
                {/* Protected Routes */}
                <Route path="/dashboard/*" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="/tutor" element={
                  <ProtectedRoute>
                    <TutorWorkspace />
                  </ProtectedRoute>
                } />
                <Route path="/tutor/course/:id" element={
                  <ProtectedRoute>
                    <CourseOverview />
                  </ProtectedRoute>
                } />
                <Route path="/academic/examos/*" element={
                  <ProtectedRoute>
                    <ExamOSRoutes />
                  </ProtectedRoute>
                } />

                <Route path="/admin/*" element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminPanel />
                  </ProtectedRoute>
                } />
                <Route path="/instructor/*" element={
                  <ProtectedRoute roles={['coach', 'admin']}>
                    <InstructorPanel />
                  </ProtectedRoute>
                } />

                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordWrapper />} />
                <Route path="/verify-payment" element={<VerifyPayment />} />
                <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </main>

            {!hideNavAndFooter && !isAuthPage && <Footer navigateTo={navigateTo} />}

            {!hideNavAndFooter && !isAuthPage && (
              <>
                <Chatbot />
                <BookingModal />
              </>
            )}
          </div>
          </DialogProvider>
        </CartProvider>
      </SocketProvider>
    </ThemeProvider>
  );
}

export default App;
