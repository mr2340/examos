import React, { useState, useEffect } from 'react';
import { Users, BookOpen, DollarSign, TrendingUp, UserPlus, Target, AlertCircle } from 'lucide-react';
import GlassCard from '../../../components/ui/GlassCard';
import { adminService } from '../../../services/adminService';

const StatCard = ({ title, value, icon: Icon, trend, delay }) => (
  <GlassCard delay={delay} className="p-6">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-slate-400 dark:text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{value}</h3>
      </div>
      <div className="p-3 bg-slate-900/5 dark:bg-white/5 rounded-xl border border-slate-900/10 dark:border-white/10 text-indigo-400">
        <Icon size={24} />
      </div>
    </div>
    <div className="mt-4 flex items-center gap-2">
      <span className={`text-sm font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
        {trend > 0 ? '+' : ''}{trend}%
      </span>
      <span className="text-xs text-slate-400 dark:text-slate-500">from last month</span>
    </div>
  </GlassCard>
);

const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rightCardTab, setRightCardTab] = useState('registrations'); // 'registrations', 'activity'

  const activityEvents = [
    { text: 'Victor Awo completed Challenge 2 (React Counter)', type: 'success', time: '10m ago' },
    { text: 'AI Tutor generated deep dive study guide on PHP PDO', type: 'info', time: '35m ago' },
    { text: 'New qualified lead "Sarah Jenkins" added to pipeline', type: 'warn', time: '1h ago' },
    { text: 'Weekly revenue milestone reached: ₦150k target complete', type: 'success', time: '3h ago' },
    { text: 'System update: Vite server hot-reload optimized', type: 'info', time: '5h ago' }
  ];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await adminService.getOverviewStats();
        setStats(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching admin stats:', err);
        setError('Failed to load dashboard metrics. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="flex flex-col items-center gap-4 text-slate-400 dark:text-slate-500 dark:text-slate-400">
          <AlertCircle size={48} className="text-red-400" />
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-slate-900/10 dark:bg-white/10 rounded-lg hover:bg-slate-900/20 dark:bg-white/20 transition-colors">Retry</button>
        </div>
      </div>
    );
  }

  const overview = stats?.stats || {};
  const recent = stats?.recentEnrollments || [];

  const maxVal = Math.max(...(stats?.revenueIntel?.map(r => r.v) || [1]));
  const svgWidth = 500;
  const svgHeight = 150;
  
  // Calculate points for the SVG line overlay
  const points = stats?.revenueIntel?.map((item, i) => {
    const N = stats.revenueIntel.length;
    const x = (i / (N - 1)) * (svgWidth - 60) + 30;
    const y = svgHeight - ((item.v / maxVal) * (svgHeight - 40)) - 10;
    return { x, y };
  }) || [];

  let linePath = '';
  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i+1];
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Overview Dashboard</h2>
        <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-1">Here's what's happening with GHDcodes today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value={overview.activeStudents || 0} icon={Users} trend={12.5} delay={0.1} />
        <StatCard title="Active Courses" value={overview.academyCourses || 0} icon={BookOpen} trend={4.2} delay={0.2} />
        <StatCard title="Total Revenue" value={overview.totalRevenue || "₦0.0M"} icon={DollarSign} trend={18.1} delay={0.3} />
        <StatCard title="Shipped Projects" value={overview.shippedProjects || 0} icon={Target} trend={-2.4} delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard delay={0.5} className="lg:col-span-2 p-6 h-96 flex flex-col relative overflow-hidden">
          <div className="flex justify-between items-center mb-6 z-10">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Revenue Overview</h3>
            <select className="bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 text-sm rounded-lg px-3 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500">
              <option>Last 6 Months</option>
            </select>
          </div>
          
          <div className="flex-1 flex items-end gap-2 px-4 pb-4 mt-4 relative">
            {/* SVG Wave Line Overlay */}
            {points.length > 0 && (
              <div className="absolute inset-x-0 bottom-12 top-0 pointer-events-none">
                <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} width="100%" height="100%" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Dotted Grid lines */}
                  <line x1="0" y1={svgHeight * 0.25} x2={svgWidth} y2={svgHeight * 0.25} stroke="rgba(255,255,255,0.04)" strokeDasharray="3,3" />
                  <line x1="0" y1={svgHeight * 0.5} x2={svgWidth} y2={svgHeight * 0.5} stroke="rgba(255,255,255,0.04)" strokeDasharray="3,3" />
                  <line x1="0" y1={svgHeight * 0.75} x2={svgWidth} y2={svgHeight * 0.75} stroke="rgba(255,255,255,0.04)" strokeDasharray="3,3" />
                  
                  {/* Fill Area */}
                  <path d={`${linePath} L ${points[points.length-1].x} ${svgHeight} L ${points[0].x} ${svgHeight} Z`} fill="url(#chartGradient)" />
                  {/* Curve Path */}
                  <path d={linePath} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" />
                  {/* Data Points */}
                  {points.map((pt, idx) => (
                    <circle key={idx} cx={pt.x} cy={pt.y} r="4" fill="#ffffff" stroke="#8b5cf6" strokeWidth="2" />
                  ))}
                </svg>
              </div>
            )}

            {stats?.revenueIntel?.map((item, i) => {
              const heightPct = Math.max(10, (item.v / maxVal) * 100);
              
              return (
                <div key={i} className="flex-1 flex flex-col justify-end items-center group z-10">
                  <div className="relative w-full max-w-[32px] flex justify-center group-hover:bg-indigo-500/20 transition-all rounded-t-sm" style={{ height: `${heightPct}%` }}>
                    <div className="absolute bottom-0 w-full bg-gradient-to-t from-indigo-600/40 to-indigo-400/60 rounded-t-sm transition-all group-hover:from-indigo-500 group-hover:to-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.1)]"></div>
                    
                    {/* Tooltip */}
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 text-white text-[10px] py-1 px-2 rounded pointer-events-none whitespace-nowrap z-20 border border-white/10">
                      ₦{(item.v / 1000).toFixed(1)}k
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 dark:text-slate-500 mt-2">{item.m}</span>
                </div>
              );
            })}
            
            {(!stats?.revenueIntel || stats.revenueIntel.length === 0) && (
              <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-slate-500 border border-dashed border-slate-900/10 dark:border-white/10 rounded-xl">
                 <p className="flex items-center gap-2"><TrendingUp size={18} /> No revenue data available</p>
              </div>
            )}
          </div>
        </GlassCard>

        <GlassCard delay={0.6} className="p-6 h-96 flex flex-col">
          {/* Header tabs toggle */}
          <div className="flex border-b border-white/10 pb-2 mb-4 shrink-0 gap-4">
            <button 
              onClick={() => setRightCardTab('registrations')}
              className={`text-sm font-semibold pb-1 border-b-2 transition-all ${
                rightCardTab === 'registrations' 
                  ? 'border-indigo-500 text-indigo-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              Registrations
            </button>
            <button 
              onClick={() => setRightCardTab('activity')}
              className={`text-sm font-semibold pb-1 border-b-2 transition-all ${
                rightCardTab === 'activity' 
                  ? 'border-indigo-500 text-indigo-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              Platform Activity
            </button>
          </div>

          {rightCardTab === 'registrations' ? (
            <div className="space-y-4 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent flex-1">
              {recent.map((student, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-900/5 dark:bg-white/5 transition-colors cursor-pointer group border border-transparent hover:border-slate-900/5 dark:border-white/5">
                  <div className="w-10 h-10 flex-shrink-0 rounded-full bg-gradient-to-r from-blue-500/20 to-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                    <UserPlus size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-slate-900 dark:text-white transition-colors truncate">{student.name}</p>
                    <p className="text-xs text-indigo-400 truncate">{student.course}</p>
                  </div>
                  <div className="ml-auto flex-shrink-0">
                    <span className="text-xs text-slate-400 dark:text-slate-500">{student.date}</span>
                  </div>
                </div>
              ))}
              
              {recent.length === 0 && (
                 <div className="text-center py-8 text-sm text-slate-400 dark:text-slate-500">
                   No recent registrations found.
                 </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent flex-1">
              {activityEvents.map((evt, idx) => {
                let badgeColor = 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
                if (evt.type === 'success') badgeColor = 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
                else if (evt.type === 'warn') badgeColor = 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
                
                return (
                  <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl border border-transparent hover:bg-white/5 hover:border-white/5 transition-all text-xs leading-normal">
                    <div className="flex-1">
                      <p className="text-slate-300">{evt.text}</p>
                      <span className="text-[10px] text-zinc-500 block mt-1">{evt.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default AdminOverview;
