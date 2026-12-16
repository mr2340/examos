import React, { useState, useEffect } from 'react';
import { Bot, Save, Sliders, MessageSquare, Zap, AlertCircle, BookOpen, Clock } from 'lucide-react';
import GlassCard from '../../../components/ui/GlassCard';
import GlassButton from '../../../components/ui/GlassButton';
import { adminService } from '../../../services/adminService';

const Toggle = ({ enabled, setEnabled }) => (
  <button 
    onClick={() => setEnabled(!enabled)}
    className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors ${enabled ? 'bg-indigo-500' : 'bg-slate-900/10 dark:bg-white/10 border border-slate-900/20 dark:border-white/20'}`}
  >
    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
  </button>
);

const AdminAiTutor = () => {
  const [settings, setSettings] = useState({});
  const [aiCourses, setAiCourses] = useState([]);
  const [courseRequests, setCourseRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [settingsRes, coursesRes, requestsRes] = await Promise.all([
          adminService.getSettings(),
          adminService.getAiCourses(),
          adminService.getCourseRequests()
        ]);
        setSettings(settingsRes.data || {});
        setAiCourses(coursesRes.data || []);
        setCourseRequests(requestsRes.data || []);
      } catch (err) {
        console.error('Error loading config:', err);
        setError('Failed to load AI Tutor config or courses.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);
      
      const payload = {
        ai_tutor_active: settings.ai_tutor_active ?? true,
        ai_auto_reply: settings.ai_auto_reply ?? false,
        ai_strict_mode: settings.ai_strict_mode ?? true,
        ai_system_prompt: settings.ai_system_prompt || '',
        ai_temperature: settings.ai_temperature || '40',
        ai_model_version: settings.ai_model_version || 'GPT-4 Turbo'
      };

      await adminService.updateSettings(payload);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Save error:', err);
      setError('Failed to save configuration.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">AI Tutor Configuration</h2>
          <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-1">Manage behavioral parameters and integration settings for the AI teaching assistant.</p>
        </div>
        <div className="flex items-center gap-3">
          {success && <span className="text-emerald-400 text-sm font-medium">Saved Successfully!</span>}
          <GlassButton icon={Save} onClick={handleSave}>
            {saving ? 'Saving...' : 'Save Config'}
          </GlassButton>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center gap-3">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <GlassCard delay={0.1} className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
              <Sliders size={20} className="text-indigo-400" />
              Core Parameters
            </h3>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">System Prompt / Persona</label>
                <textarea 
                  value={settings.ai_system_prompt || "You are an expert software engineering mentor at GHDcodes. Guide students through problems using the Socratic method. Never give direct code answers immediately."}
                  onChange={(e) => handleChange('ai_system_prompt', e.target.value)}
                  className="w-full h-32 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl p-3 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Creativity (Temperature: {(settings.ai_temperature || 40) / 100})</label>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={settings.ai_temperature || 40} 
                    onChange={(e) => handleChange('ai_temperature', e.target.value)}
                    className="w-full accent-indigo-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Model Version</label>
                  <select 
                    value={settings.ai_model_version || 'GPT-4 Turbo'}
                    onChange={(e) => handleChange('ai_model_version', e.target.value)}
                    className="w-full bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  >
                    <option>GPT-4 Turbo</option>
                    <option>Claude 3.5 Sonnet</option>
                    <option>Gemini 1.5 Pro</option>
                  </select>
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard delay={0.2} className="p-6">
             <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
              <MessageSquare size={20} className="text-emerald-400" />
              Context Integration
            </h3>
            <p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-400 mb-4">Select which data sources the AI Tutor can access to answer student queries.</p>
            
            <div className="space-y-3">
              {['Curriculum Documentation', 'Student Past Code Submissions', 'Internal Slack Knowledge Base', 'External Web Search'].map((src, i) => (
                <label key={i} className="flex items-center gap-3 p-3 border border-slate-900/5 dark:border-white/5 bg-slate-900/5 dark:bg-white/5 rounded-xl cursor-pointer hover:bg-slate-900/10 dark:bg-white/10 transition-colors">
                  <input type="checkbox" defaultChecked={i < 2} className="w-4 h-4 rounded text-indigo-500 focus:ring-indigo-500/50 bg-white/60 dark:bg-black/20 border-slate-900/20 dark:border-white/20" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{src}</span>
                </label>
              ))}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-6">
          <GlassCard delay={0.3} className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
              <Zap size={20} className="text-amber-400" />
              Quick Toggles
            </h3>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">Tutor Active</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Enable AI globally</p>
                </div>
                <Toggle enabled={settings.ai_tutor_active ?? true} setEnabled={(val) => handleChange('ai_tutor_active', val)} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">Auto-Reply</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Reply to forum posts</p>
                </div>
                <Toggle enabled={settings.ai_auto_reply ?? false} setEnabled={(val) => handleChange('ai_auto_reply', val)} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">Strict Mode</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Enforce academic honesty</p>
                </div>
                <Toggle enabled={settings.ai_strict_mode ?? true} setEnabled={(val) => handleChange('ai_strict_mode', val)} />
              </div>
            </div>
          </GlassCard>

          <GlassCard delay={0.4} className="p-6 border-indigo-500/30 bg-indigo-500/5">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 border border-indigo-500/30">
                <Bot size={32} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">Tutor Health</h4>
                <p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-400">All systems operational. Latency is &lt; 200ms.</p>
              </div>
              <GlassButton variant="secondary" className="w-full text-xs">View Logs</GlassButton>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* AI Courses Table */}
      <GlassCard delay={0.5} className="mt-8">
        <div className="p-6 border-b border-slate-900/10 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen size={20} className="text-indigo-400" />
            Recently Generated Courses
          </h3>
          <p className="text-sm text-slate-500 mt-1">Monitor the courses being generated by students on the platform.</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-900/10 dark:border-white/10 bg-slate-900/5 dark:bg-white/5">
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Topic</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Student</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Modules/Steps</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
              {aiCourses.length > 0 ? (
                aiCourses.map((course) => (
                  <tr key={course.id} className="hover:bg-slate-900/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">
                      {course.topic}
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">
                      <div>{course.studentName}</div>
                      <div className="text-xs text-slate-500">{course.studentEmail}</div>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {course.stepsCount} steps
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">
                      {new Date(course.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <Clock className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
                      <p>No AI courses generated yet.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Course Requests Table */}
      <GlassCard delay={0.6} className="mt-8">
        <div className="p-6 border-b border-slate-900/10 dark:border-white/10 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare size={20} className="text-emerald-400" />
              Student Course Requests
            </h3>
            <p className="text-sm text-slate-500 mt-1">Review topics students want to learn but couldn't find.</p>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-900/10 dark:border-white/10 bg-slate-900/5 dark:bg-white/5">
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Requested Topic</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Votes</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
              {courseRequests.length > 0 ? (
                courseRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-900/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">
                      {req.title}
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        {req.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">
                      {req.votes}
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-sm text-right">
                      <GlassButton variant="primary" className="text-xs py-1 px-3">
                        <Zap size={14} className="inline mr-1" /> Generate
                      </GlassButton>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <Clock className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
                      <p>No student requests yet.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

export default AdminAiTutor;
