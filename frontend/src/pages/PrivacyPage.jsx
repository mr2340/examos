import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, FileText, Database, Shield, Server, Eye, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const privacySections = [
  { id: 'information-we-collect', title: '1. Information We Collect', icon: <Database size={16} /> },
  { id: 'how-we-use', title: '2. How We Use Your Data', icon: <FileText size={16} /> },
  { id: 'data-security', title: '3. Data Security & Storage', icon: <Shield size={16} /> },
  { id: 'third-party', title: '4. Third-Party Services', icon: <Server size={16} /> },
  { id: 'your-rights', title: '5. Your Rights & Choices', icon: <Eye size={16} /> },
  { id: 'contact', title: '6. Contact Information', icon: <Mail size={16} /> },
];

const PrivacyPage = () => {
  const [activeSection, setActiveSection] = useState('information-we-collect');

  useEffect(() => {
    window.scrollTo(0, 0);

    const handleScroll = () => {
      const sections = privacySections.map(s => document.getElementById(s.id));
      const scrollPosition = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(section.id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 120;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#030303] text-zinc-900 dark:text-zinc-100 font-sans selection:bg-purple-500/30">
      
      {/* Premium Ambient Background */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-blue-600/5 dark:bg-blue-900/10 blur-[120px] rounded-full pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 flex flex-col md:flex-row gap-12 lg:gap-24">
        
        {/* Left Sidebar (Sticky Table of Contents) */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-32">
            <Link to="/" className="group inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-medium mb-12 transition-colors text-sm uppercase tracking-widest">
              <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back to Home
            </Link>
            
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-6">Table of Contents</h3>
            <nav className="flex flex-col gap-2 border-l border-zinc-200 dark:border-zinc-800">
              {privacySections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`flex items-center gap-3 px-4 py-2 text-sm text-left transition-all relative ${
                    activeSection === section.id 
                      ? 'text-blue-600 dark:text-blue-400 font-semibold' 
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {/* Active Indicator Line */}
                  {activeSection === section.id && (
                    <motion.div 
                      layoutId="activeIndicatorPrivacy"
                      className="absolute left-[-1px] top-0 bottom-0 w-[2px] bg-blue-600 dark:bg-blue-500" 
                    />
                  )}
                  {section.icon}
                  <span>{section.title}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 max-w-3xl">
          
          {/* Mobile Back Button */}
          <Link to="/" className="md:hidden inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white font-medium mb-8 transition-colors text-sm uppercase tracking-widest">
            <ArrowLeft size={16} /> Back
          </Link>

          <header className="mb-16">
            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-center mb-8">
              <Lock className="w-8 h-8 text-blue-600 dark:text-blue-500" />
            </div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-4">
              Privacy Policy
            </h1>
            <p className="text-lg text-zinc-500 dark:text-zinc-400 font-light">
              Effective Date: July 2, 2026
            </p>
          </header>

          <div className="space-y-16 text-base md:text-lg leading-relaxed text-zinc-600 dark:text-zinc-300 font-light prose prose-zinc dark:prose-invert max-w-none prose-headings:font-medium prose-a:text-blue-600 dark:prose-a:text-blue-400">
            
            <section id="information-we-collect" className="scroll-mt-32">
              <h2 className="text-2xl font-medium text-zinc-900 dark:text-white mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-4">1. Information We Collect</h2>
              <p>
                At GHD Technologies, we believe in transparent data practices. We collect information strictly to provide, secure, and improve our services across GHD Learn and GHD Agency.
              </p>
              <ul className="list-disc pl-6 mt-4 space-y-2">
                <li><strong>Account Information:</strong> Name, email address, and encrypted passwords.</li>
                <li><strong>Learning Analytics:</strong> Exam scores, flashcard mastery rates, and AI Tutor chat histories (utilized strictly to personalize your learning trajectory).</li>
                <li><strong>Usage Data:</strong> Device type, browser metadata, and IP addresses for security auditing.</li>
              </ul>
            </section>

            <section id="how-we-use" className="scroll-mt-32">
              <h2 className="text-2xl font-medium text-zinc-900 dark:text-white mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-4">2. How We Use Your Data</h2>
              <p>
                Your data powers the intelligence of the platform. We use the information we collect to operate, maintain, and optimize our proprietary AI models.
              </p>
              <p className="mt-4">
                Specifically, your document uploads (PDFs, PPTXs) are temporarily parsed by our ingestion engine (e.g., Gemini Vision) solely for the purpose of generating your personalized mock exams and flashcards. <strong>We do not use your private study materials to train public LLMs.</strong>
              </p>
            </section>

            <section id="data-security" className="scroll-mt-32">
              <h2 className="text-2xl font-medium text-zinc-900 dark:text-white mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-4">3. Data Security & Storage</h2>
              <p>
                We implement enterprise-grade security protocols to protect your data from unauthorized access or alteration.
              </p>
              <ul className="list-disc pl-6 mt-4 space-y-2">
                <li>All data is encrypted in transit using TLS 1.3.</li>
                <li>Sensitive data (like passwords) is hashed utilizing bcrypt.</li>
                <li>Our PostgreSQL databases are housed in secure, isolated VPCs.</li>
              </ul>
            </section>

            <section id="third-party" className="scroll-mt-32">
              <h2 className="text-2xl font-medium text-zinc-900 dark:text-white mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-4">4. Third-Party Services</h2>
              <p>
                To provide our services, we utilize trusted third-party infrastructure providers (e.g., AWS, Vercel, Supabase, Cloudinary). These sub-processors are bound by strict Data Processing Agreements (DPAs).
              </p>
              <p className="mt-4 text-zinc-900 dark:text-white font-medium">
                We will never sell, rent, or trade your personal data to third-party data brokers or advertisers.
              </p>
            </section>

            <section id="your-rights" className="scroll-mt-32">
              <h2 className="text-2xl font-medium text-zinc-900 dark:text-white mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-4">5. Your Rights & Choices</h2>
              <p>
                Under modern data protection laws, you retain full ownership of your data. You have the unequivocal right to:
              </p>
              <ul className="list-disc pl-6 mt-4 space-y-2">
                <li>Access the personal data we hold about you.</li>
                <li>Request the permanent deletion of your account and all associated data ("Right to be Forgotten").</li>
                <li>Opt-out of any non-essential promotional communications.</li>
              </ul>
            </section>

            <section id="contact" className="scroll-mt-32">
              <h2 className="text-2xl font-medium text-zinc-900 dark:text-white mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-4">6. Contact Information</h2>
              <p>
                If you have questions regarding this Privacy Policy, wish to exercise your data rights, or have a security concern, please contact our Data Protection Officer (DPO).
              </p>
              <p className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-800 text-sm">
                Reach out to us securely at <a href="mailto:privacy@ghdcodes.com">privacy@ghdcodes.com</a>.
              </p>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
};

export default PrivacyPage;
