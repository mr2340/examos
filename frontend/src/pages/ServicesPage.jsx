import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Quote, Star, Workflow, Code2, ShieldCheck, Database, Layers, Rocket, Zap, Search, Server } from 'lucide-react';
import { Link } from 'react-router-dom';

const serviceTiers = [
  {
    id: 'sprint',
    title: 'MVP Engineering Sprint',
    target: 'Early-stage Startups & Founders',
    desc: 'Transform raw product specifications into functional high-fidelity prototypes and reliable MVP releases within strict timeframe parameters.',
    deliverables: [
      'Comprehensive Technical Architecture Blueprint',
      'Figma High-Fidelity UI/UX wireframes',
      'React / Next.js Responsive Client Frontend',
      'Production deployment on AWS / Vercel'
    ],
    highlight: false,
    icon: <Code2 className="w-6 h-6 text-purple-600 dark:text-purple-500" />
  },
  {
    id: 'enterprise',
    title: 'Enterprise Dedicated Pods',
    target: 'Growth Stage Scale-ups & Corporations',
    desc: 'Augment your existing core technical operations with dedicated senior full-stack pods operating under strict continuous delivery paradigms.',
    deliverables: [
      'Dedicated Senior Tech Lead & Engineers',
      'Custom CI/CD automated test-driven deployment',
      'Penetration Testing & SOC2 compliant workflows',
      '24/7 dedicated telemetry monitoring'
    ],
    highlight: true,
    icon: <Database className="w-6 h-6 text-purple-600 dark:text-purple-500" />
  },
  {
    id: 'consulting',
    title: 'Code Audit & Cloud Rescue',
    target: 'Legacy Infrastructures & Unstable Backends',
    desc: 'Identify critical performance bottlenecks, memory leaks, security vulnerabilities, and legacy package incompatibilities across active codebases.',
    deliverables: [
      'Comprehensive Static Code Analysis Document',
      'Kubernetes cluster restructuring',
      'Database query execution plan rewriting',
      'Emergency uptime restoration protocols'
    ],
    highlight: false,
    icon: <ShieldCheck className="w-6 h-6 text-purple-600 dark:text-purple-500" />
  }
];

const processSteps = [
  {
    title: "Discovery & Architecture",
    desc: "We don't just write code. We spend the first phase understanding your business logic, mapping data flows, and architecting a highly scalable, fault-tolerant system blueprint.",
    icon: <Search className="w-6 h-6 text-purple-600 dark:text-purple-400" />
  },
  {
    title: "UI/UX & Prototyping",
    desc: "Our design team translates the architecture into high-fidelity, component-driven Figma wireframes, ensuring the user experience matches the world-class engineering underneath.",
    icon: <Layers className="w-6 h-6 text-purple-600 dark:text-purple-400" />
  },
  {
    title: "Agile Engineering",
    desc: "We deploy cross-functional pods to execute the blueprint. Working in rapid, transparent sprints with continuous integration, automated testing, and strict code reviews.",
    icon: <Code2 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
  },
  {
    title: "Deployment & Scale",
    desc: "We push to production using robust CI/CD pipelines, configure edge caching, setup database sharding if needed, and establish 24/7 telemetry monitoring for the infrastructure.",
    icon: <Rocket className="w-6 h-6 text-purple-600 dark:text-purple-400" />
  }
];

const technologies = [
  {
    category: "Frontend & Client",
    icon: <Code2 className="w-5 h-5 text-purple-500" />,
    techs: ["React 18", "Next.js 14", "TypeScript", "Tailwind CSS", "Framer Motion", "Zustand"]
  },
  {
    category: "Backend & Core",
    icon: <Server className="w-5 h-5 text-purple-500" />,
    techs: ["Node.js", "Express", "Python / Django", "Go", "GraphQL", "REST APIs"]
  },
  {
    category: "Data & State",
    icon: <Database className="w-5 h-5 text-purple-500" />,
    techs: ["PostgreSQL", "MongoDB", "Redis", "Prisma ORM", "Supabase", "Elasticsearch"]
  },
  {
    category: "DevOps & Cloud",
    icon: <Rocket className="w-5 h-5 text-purple-500" />,
    techs: ["AWS", "Google Cloud", "Docker", "Kubernetes", "Vercel Edge", "GitHub Actions"]
  }
];

const reviewsData = [
  {
    id: 1,
    client: 'Chinedu Eze',
    role: 'CTO, PayVessel Core',
    text: 'GHDcodes stepped in when our transaction throughput spiked past our legacy server limits. Within 3 weeks, their dedicated pod re-architected our state engine with custom Redis caching layers. Uptime has remained at a steady 99.99% ever since.',
    rating: 5
  },
  {
    id: 2,
    client: 'Amina Balogun',
    role: 'Founder, EduSphere LMS',
    text: 'The absolute standard of their engineering is mind-blowing. They delivered our virtual proctoring streaming modules flawlessly on mobile and PC, navigating local Nigerian bandwidth challenges gracefully.',
    rating: 5
  },
  {
    id: 3,
    client: 'Tunde Olatunji',
    role: 'Product Lead, AgroTrade Africa',
    text: 'Working with GHDcodes felt like pair programming with premium senior developers. The custom wireframe design and subsequent implementation matched perfectly. Highly highly recommended.',
    rating: 5
  }
];

const ServicesPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#030303] text-zinc-900 dark:text-white font-sans selection:bg-purple-500/30 pt-24 pb-32">
      
      {/* Ambient Glows */}
      <div className="fixed top-0 right-0 w-[800px] h-[600px] bg-purple-600/5 blur-[150px] rounded-full pointer-events-none z-0" />
      <div className="fixed top-[40%] left-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[150px] rounded-full pointer-events-none z-0" />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Navigation */}
        <Link to="/about" className="group inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-bold mb-20 transition-colors text-xs uppercase tracking-widest">
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back
        </Link>

        {/* Minimal Hero Section */}
        <header className="mb-32 text-center max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 mb-8">
              <Workflow size={14} className="text-purple-600 dark:text-purple-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">Enterprise Agency Engineering</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-zinc-900 dark:text-white mb-8 leading-tight">
              Architecting <span className="font-serif italic text-purple-600 dark:text-purple-400">Scale.</span>
            </h1>
            <p className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 font-light leading-relaxed mb-12">
              From high-velocity MVP sprints for ambitious startups to fully autonomous engineering pods for enterprise scale-ups.
            </p>
          </motion.div>
        </header>

        {/* Services Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-40">
          {serviceTiers.map((tier, index) => (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              className={`p-10 rounded-[32px] border transition-transform duration-300 hover:-translate-y-2 ${
                tier.highlight 
                  ? 'bg-zinc-900 dark:bg-zinc-900 border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-purple-900/10' 
                  : 'bg-white dark:bg-[#09090b] border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-none'
              }`}
            >
              <div className="flex justify-between items-start mb-8">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${tier.highlight ? 'bg-zinc-800' : 'bg-purple-50 dark:bg-purple-900/20'}`}>
                  {tier.icon}
                </div>
              </div>

              <div className="mb-8">
                <span className={`text-xs font-bold uppercase tracking-widest mb-3 block ${tier.highlight ? 'text-purple-400' : 'text-purple-600 dark:text-purple-500'}`}>
                  {tier.target}
                </span>
                <h3 className={`text-2xl font-semibold mb-4 ${tier.highlight ? 'text-white' : 'text-zinc-900 dark:text-white'}`}>
                  {tier.title}
                </h3>
                <p className={`font-light leading-relaxed ${tier.highlight ? 'text-zinc-400' : 'text-zinc-600 dark:text-zinc-400'}`}>
                  {tier.desc}
                </p>
              </div>

              <div className="space-y-4 mb-10">
                {tier.deliverables.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 size={18} className={`shrink-0 mt-0.5 ${tier.highlight ? 'text-purple-400' : 'text-purple-600 dark:text-purple-500'}`} />
                    <span className={`text-sm ${tier.highlight ? 'text-zinc-300' : 'text-zinc-700 dark:text-zinc-300'}`}>{item}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
                className={`w-full py-4 rounded-full text-sm font-bold tracking-wide transition-colors ${
                  tier.highlight 
                    ? 'bg-purple-600 text-white hover:bg-purple-500' 
                    : 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200'
                }`}
              >
                Request Deployment
              </button>
            </motion.div>
          ))}
        </div>

        {/* NEW SECTION: The Engineering Process */}
        <section className="mb-40">
          <div className="text-center mb-16">
            <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
              Our Methodology
            </span>
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              The Engineering <span className="font-serif italic text-purple-600 dark:text-purple-400">Pipeline.</span>
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((step, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.6 }}
                className="p-8 rounded-[32px] bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-none"
              >
                <div className="w-12 h-12 rounded-full bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center mb-6">
                  {step.icon}
                </div>
                <div className="text-4xl font-light text-zinc-200 dark:text-zinc-800 mb-6">0{idx + 1}</div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">{step.title}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* NEW SECTION: Core Technologies */}
        <section className="mb-40 max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
              Tech Stack
            </span>
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              Technologies We <span className="font-serif italic text-purple-600 dark:text-purple-400">Master.</span>
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {technologies.map((stack, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.6 }}
                className="p-8 rounded-[32px] bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-none hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
                    {stack.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-zinc-900 dark:text-white">{stack.category}</h3>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  {stack.techs.map((tech, tIdx) => (
                    <div 
                      key={tIdx} 
                      className="px-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 font-medium text-sm border border-transparent hover:border-purple-500/30 transition-colors"
                    >
                      {tech}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Client Reviews Section */}
        <section className="mb-32">
          <div className="text-center mb-16">
            <span className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">
              Client Testimonials
            </span>
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              Verified Partner <span className="font-serif italic text-purple-600 dark:text-purple-400">Success.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviewsData.map((review, idx) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.6 }}
                className="p-8 rounded-[32px] bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 relative group hover:-translate-y-2 transition-transform duration-300 shadow-xl shadow-zinc-200/20 dark:shadow-none"
              >
                <Quote size={40} className="absolute top-6 right-6 text-zinc-100 dark:text-zinc-800/50 group-hover:text-purple-500/10 transition-colors" />
                
                <div className="flex gap-1 mb-6 text-purple-500">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>

                <p className="text-lg text-zinc-700 dark:text-zinc-300 font-light leading-relaxed mb-8 relative z-10">
                  "{review.text}"
                </p>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 font-bold uppercase">
                    {review.client.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-zinc-900 dark:text-white">{review.client}</div>
                    <div className="text-sm text-purple-600 dark:text-purple-500 font-medium">{review.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};

export default ServicesPage;
