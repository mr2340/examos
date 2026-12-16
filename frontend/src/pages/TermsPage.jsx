import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Shield, CheckCircle2, AlertTriangle, FileText, Lock, Scale, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const termsSections = [
  { id: 'introduction', title: '1. Introduction', icon: <FileText size={16} /> },
  { id: 'ghd-learn', title: '2. GHD Learn (Academy)', icon: <Zap size={16} /> },
  { id: 'ghd-agency', title: '3. GHD Agency (Solutions)', icon: <CheckCircle2 size={16} /> },
  { id: 'security', title: '4. User Accounts & Security', icon: <Lock size={16} /> },
  { id: 'intellectual-property', title: '5. Intellectual Property', icon: <Scale size={16} /> },
  { id: 'liability', title: '6. Limitation of Liability', icon: <AlertTriangle size={16} /> },
];

const TermsPage = () => {
  const [activeSection, setActiveSection] = useState('introduction');

  useEffect(() => {
    window.scrollTo(0, 0);

    const handleScroll = () => {
      const sections = termsSections.map(s => document.getElementById(s.id));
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
    <div className="min-h-screen bg-[#030303] text-white font-sans selection:bg-purple-500/30">
      
      {/* Premium Ambient Background */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 flex flex-col md:flex-row gap-12 lg:gap-24">
        
        {/* Left Sidebar (Sticky Table of Contents) */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-32">
            <Link to="/" className="group inline-flex items-center gap-2 text-zinc-500 hover:text-white font-bold mb-12 transition-colors text-xs uppercase tracking-widest">
              <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back to Home
            </Link>
            
            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-6">Table of Contents</h3>
            <nav className="flex flex-col gap-2 border-l border-zinc-800">
              {termsSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`flex items-center gap-3 px-4 py-2 text-sm text-left transition-all relative ${
                    activeSection === section.id 
                      ? 'text-purple-400 font-bold bg-purple-500/5 rounded-r-lg' 
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {/* Active Indicator Line */}
                  {activeSection === section.id && (
                    <motion.div 
                      layoutId="activeIndicator"
                      className="absolute left-[-1px] top-0 bottom-0 w-[2px] bg-purple-500" 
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
          <Link to="/" className="md:hidden inline-flex items-center gap-2 text-zinc-500 hover:text-white font-bold mb-8 transition-colors text-xs uppercase tracking-widest">
            <ArrowLeft size={16} /> Back
          </Link>

          <header className="mb-16">
            <div className="w-16 h-16 rounded-2xl bg-[#0a0a0a] border border-zinc-800 shadow-sm flex items-center justify-center mb-8 relative">
              <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full" />
              <Shield className="w-8 h-8 text-purple-400 relative z-10" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">
              Terms of Service
            </h1>
            <p className="text-sm font-bold uppercase tracking-widest text-purple-400/80">
              Effective Date: July 2, 2026
            </p>
          </header>

          <div className="space-y-16 text-base md:text-lg leading-relaxed text-zinc-400 font-medium">
            
            <section id="introduction" className="scroll-mt-32">
              <h2 className="text-2xl font-black text-white mb-6 border-b border-zinc-800 pb-4">1. Introduction</h2>
              <p>
                Welcome to GHD Technologies ("we," "our," or "us"). By accessing or using our website, services, GHD Learn, or GHD Agency solutions, you agree to be bound by these Terms of Service. These terms constitute a legally binding agreement between you and GHD Technologies.
              </p>
              <p className="mt-4">
                If you do not agree with any part of these terms, you must immediately discontinue your use of our platforms and services.
              </p>
            </section>

            <section id="ghd-learn" className="scroll-mt-32">
              <h2 className="text-2xl font-black text-white mb-6 border-b border-zinc-800 pb-4">2. GHD Learn (Academy)</h2>
              <p>
                GHD Learn is our proprietary AI-powered learning ecosystem. Subject to your compliance with these Terms, users are granted a limited, non-exclusive, non-transferable, and revocable license to access our educational content, AI tutoring, and tools strictly for personal, non-commercial use.
              </p>
              <ul className="list-disc pl-6 mt-4 space-y-2 marker:text-purple-500 text-zinc-300">
                <li>Account sharing, sub-licensing, or reselling access is strictly prohibited.</li>
                <li>Automated scraping or extraction of course material or AI responses is forbidden.</li>
                <li>We reserve the right to suspend accounts utilizing excessive AI compute beyond fair-use limits.</li>
              </ul>
            </section>

            <section id="ghd-agency" className="scroll-mt-32">
              <h2 className="text-2xl font-black text-white mb-6 border-b border-zinc-800 pb-4">3. GHD Agency (Solutions)</h2>
              <p>
                GHD Agency provides elite, custom software development and digital solutions to enterprise clients. Project timelines, deliverables, payment schedules, and intellectual property rights will be governed entirely by specific <strong className="text-white">Master Service Agreements (MSAs)</strong> or Statements of Work (SOWs) signed prior to the commencement of any engineering work.
              </p>
              <p className="mt-4">
                These generic terms of service act as a baseline, but formal MSAs will supersede them in the event of a conflict regarding agency work.
              </p>
            </section>

            <section id="security" className="scroll-mt-32">
              <h2 className="text-2xl font-black text-white mb-6 border-b border-zinc-800 pb-4">4. User Accounts & Security</h2>
              <p>
                You are solely responsible for maintaining the strict confidentiality of your account credentials (email, password, OAuth tokens). You agree to notify us immediately at <a href="mailto:security@ghdcodes.com" className="text-purple-400 hover:text-purple-300 hover:underline transition-colors">security@ghdcodes.com</a> of any suspected unauthorized use of your account. 
              </p>
              <p className="mt-4">
                GHD Technologies implements industry-standard encryption (bcrypt, JWT), but we are not liable for any data loss, breaches, or damages arising directly from your failure to adequately protect your login information.
              </p>
            </section>

            <section id="intellectual-property" className="scroll-mt-32">
              <h2 className="text-2xl font-black text-white mb-6 border-b border-zinc-800 pb-4">5. Intellectual Property</h2>
              <p>
                All platform architecture, frontend codebases, backend algorithms, trademarks, logos, visual designs, and copy provided by GHD Technologies remain the exclusive intellectual property of GHD Technologies.
              </p>
              <p className="mt-4">
                Except for open-source libraries explicitly declared under MIT or GPL licenses within our repositories, unauthorized reproduction, reverse engineering, or distribution of our proprietary code is strictly prohibited and subject to legal action.
              </p>
            </section>

            <section id="liability" className="scroll-mt-32">
              <h2 className="text-2xl font-black text-white mb-6 border-b border-zinc-800 pb-4">6. Limitation of Liability</h2>
              <p>
                To the maximum extent permitted by law, GHD Technologies shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, or academic standing, resulting from your use of or inability to use the platform.
              </p>
              <div className="mt-12 pt-8 border-t border-zinc-800 flex items-center justify-between text-sm">
                <span className="text-zinc-500 font-bold uppercase tracking-widest">Questions?</span>
                <a href="mailto:hello@ghdcodes.com" className="px-4 py-2 bg-[#0a0a0a] border border-zinc-800 hover:border-purple-500/50 rounded-lg text-purple-400 font-bold transition-colors">hello@ghdcodes.com</a>
              </div>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
};

export default TermsPage;
