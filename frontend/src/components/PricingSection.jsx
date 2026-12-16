import React, { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';

const PricingSection = () => {
  const [isAnnual, setIsAnnual] = useState(true);

  return (
    <section className="relative w-full py-32 bg-zinc-50 dark:bg-[#030303] overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header & Toggle */}
        <div className="flex flex-col items-center justify-center text-center mb-24">
          <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white mb-6">
            Simple, Transparent <span className="font-serif italic text-purple-600 dark:text-purple-500">Pricing.</span>
          </h2>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto mb-10 font-light">
            Invest in your education with tools designed to guarantee success. Choose the plan that fits your ambition.
          </p>

          <div className="flex items-center gap-3 bg-zinc-200/50 dark:bg-zinc-800/50 p-1 rounded-full border border-zinc-200 dark:border-zinc-800">
            <button 
              onClick={() => setIsAnnual(false)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${!isAnnual ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'}`}
            >
              Monthly
            </button>
            <button 
              onClick={() => setIsAnnual(true)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${isAnnual ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'}`}
            >
              Annually <span className="text-[10px] uppercase tracking-widest text-purple-600 dark:text-purple-400 font-bold bg-purple-100 dark:bg-purple-900/30 px-2 py-0.5 rounded-full">Save 20%</span>
            </button>
          </div>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          
          {/* Free Tier */}
          <div className="rounded-[40px] p-8 md:p-10 bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800 flex flex-col">
            <h3 className="text-2xl font-medium text-zinc-900 dark:text-white mb-2">Basic</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Essential tools to get started.</p>
            <div className="mb-8">
              <span className="text-5xl font-medium tracking-tight text-zinc-900 dark:text-white">$0</span>
              <span className="text-zinc-500 dark:text-zinc-400">/month</span>
            </div>
            <button className="w-full py-4 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors mb-8">
              Get Started Free
            </button>
            <ul className="flex flex-col gap-4 flex-grow">
              <li className="flex items-start gap-3 text-zinc-600 dark:text-zinc-300 text-sm">
                <Check className="w-5 h-5 text-purple-500 shrink-0" />
                <span>3 Mock Exams per month</span>
              </li>
              <li className="flex items-start gap-3 text-zinc-600 dark:text-zinc-300 text-sm">
                <Check className="w-5 h-5 text-purple-500 shrink-0" />
                <span>Basic AI Tutor Access</span>
              </li>
              <li className="flex items-start gap-3 text-zinc-600 dark:text-zinc-300 text-sm">
                <Check className="w-5 h-5 text-purple-500 shrink-0" />
                <span>100 Flashcards Generation</span>
              </li>
            </ul>
          </div>

          {/* Pro Tier */}
          <div className="relative rounded-[40px] p-8 md:p-10 bg-zinc-900 dark:bg-white border border-purple-500/30 shadow-[0_0_40px_rgba(168,85,247,0.15)] flex flex-col transform md:-translate-y-4">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-purple-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              Most Popular
            </div>
            <h3 className="text-2xl font-medium text-white dark:text-zinc-900 mb-2">Pro Scholar</h3>
            <p className="text-zinc-400 dark:text-zinc-500 text-sm mb-6">Unlimited power for serious students.</p>
            <div className="mb-8">
              <span className="text-5xl font-medium tracking-tight text-white dark:text-zinc-900">${isAnnual ? '12' : '15'}</span>
              <span className="text-zinc-400 dark:text-zinc-500">/month</span>
            </div>
            <button className="w-full py-4 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-medium transition-colors mb-8 flex items-center justify-center gap-2">
              Upgrade to Pro <ArrowRight className="w-4 h-4" />
            </button>
            <ul className="flex flex-col gap-4 flex-grow">
              <li className="flex items-start gap-3 text-zinc-300 dark:text-zinc-600 text-sm">
                <Check className="w-5 h-5 text-purple-400 shrink-0" />
                <span>Unlimited Mock Exams</span>
              </li>
              <li className="flex items-start gap-3 text-zinc-300 dark:text-zinc-600 text-sm">
                <Check className="w-5 h-5 text-purple-400 shrink-0" />
                <span>Advanced AI Tutor (GPT-4)</span>
              </li>
              <li className="flex items-start gap-3 text-zinc-300 dark:text-zinc-600 text-sm">
                <Check className="w-5 h-5 text-purple-400 shrink-0" />
                <span>Unlimited Flashcards & Notes</span>
              </li>
              <li className="flex items-start gap-3 text-zinc-300 dark:text-zinc-600 text-sm">
                <Check className="w-5 h-5 text-purple-400 shrink-0" />
                <span>Priority Academic Coaching</span>
              </li>
            </ul>
          </div>

          {/* Agency/Custom Tier */}
          <div className="rounded-[40px] p-8 md:p-10 bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800 flex flex-col">
            <h3 className="text-2xl font-medium text-zinc-900 dark:text-white mb-2">Enterprise</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">For schools, agencies, and large teams.</p>
            <div className="mb-8">
              <span className="text-5xl font-medium tracking-tight text-zinc-900 dark:text-white">Custom</span>
            </div>
            <button className="w-full py-4 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors mb-8">
              Contact Sales
            </button>
            <ul className="flex flex-col gap-4 flex-grow">
              <li className="flex items-start gap-3 text-zinc-600 dark:text-zinc-300 text-sm">
                <Check className="w-5 h-5 text-blue-500 shrink-0" />
                <span>Custom Domain & Whitelabeling</span>
              </li>
              <li className="flex items-start gap-3 text-zinc-600 dark:text-zinc-300 text-sm">
                <Check className="w-5 h-5 text-blue-500 shrink-0" />
                <span>Dedicated Success Manager</span>
              </li>
              <li className="flex items-start gap-3 text-zinc-600 dark:text-zinc-300 text-sm">
                <Check className="w-5 h-5 text-blue-500 shrink-0" />
                <span>Custom AI Model Fine-Tuning</span>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </section>
  );
};

export default PricingSection;
