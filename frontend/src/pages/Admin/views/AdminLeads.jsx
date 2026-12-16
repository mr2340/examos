import React, { useState, useEffect } from 'react';
import { Target, Kanban, Phone, Mail, AlertCircle, Plus, Edit2, Trash2, Sparkles, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import GlassCard from '../../../components/ui/GlassCard';
import GlassButton from '../../../components/ui/GlassButton';
import GlassModal from '../../../components/ui/GlassModal';
import { adminService } from '../../../services/adminService';

const LeadCard = ({ lead, onEdit, onDelete, onAiScore }) => {
  return (
    <div className="bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl p-4 hover:border-slate-900/20 dark:border-white/20 transition-all cursor-pointer group">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-400 transition-colors truncate pr-2">{lead.name}</h4>
      </div>
      <p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-400 mb-1">{lead.service || 'Consulting'}</p>
      <p className="text-xs text-slate-400 dark:text-slate-500 mb-4 truncate">{lead.email}</p>
      <div className="flex items-center gap-2 mt-auto">
        <button className="p-1.5 bg-slate-900/5 dark:bg-white/5 hover:bg-slate-900/10 dark:bg-white/10 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"><Mail size={14} /></button>
        <button className="p-1.5 bg-slate-900/5 dark:bg-white/5 hover:bg-slate-900/10 dark:bg-white/10 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"><Phone size={14} /></button>
        <div className="flex-1"></div>
        <button onClick={(e) => { e.stopPropagation(); onAiScore(lead); }} className="p-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg transition-colors" title="AI Lead Evaluation"><Sparkles size={14} /></button>
        <button onClick={() => onEdit(lead)} className="p-1.5 bg-slate-900/5 dark:bg-white/5 hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-500 rounded-lg transition-colors"><Edit2 size={14} /></button>
        <button onClick={() => onDelete(lead.id || lead._id)} className="p-1.5 bg-slate-900/5 dark:bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-lg transition-colors"><Trash2 size={14} /></button>
      </div>
    </div>
  );
};

const AdminLeads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: '',
    status: 'new'
  });

  // AI Evaluation states
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [evaluatingLead, setEvaluatingLead] = useState(null);
  const [aiReport, setAiReport] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);

  const stages = ['new', 'contacted', 'qualified', 'closed'];
  
  // Format the stage string for display
  const formatStageName = (stage) => {
    return stage.charAt(0).toUpperCase() + stage.slice(1);
  };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const data = await adminService.getLeads();
      setLeads(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError('Failed to load leads pipeline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openCreateModal = () => {
    setEditingLead(null);
    setFormData({ name: '', email: '', phone: '', service: '', message: '', status: 'new' });
    setIsModalOpen(true);
  };

  const openEditModal = (lead) => {
    setEditingLead(lead);
    setFormData({
      name: lead.name || '',
      email: lead.email || '',
      phone: lead.phone || '',
      service: lead.service || '',
      message: lead.message || '',
      status: lead.status || 'new'
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) return;
    try {
      await adminService.deleteLead(id);
      await fetchLeads();
    } catch (err) {
      console.error('Failed to delete lead:', err);
      alert('Failed to delete lead');
    }
  };

  const handleAiScore = async (lead) => {
    setEvaluatingLead(lead);
    setAiReport('');
    setIsAiModalOpen(true);
    setIsEvaluating(true);

    try {
      const token = localStorage.getItem('ghd_token') || localStorage.getItem('token');
      const leadMessage = lead.message || 'No inquiry context or initial message details provided.';
      
      const response = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          question: `Perform a professional project lead qualification and dynamic scoring report based on the following prospect details:
- Prospect Name: ${lead.name}
- Email Address: ${lead.email}
- Service Requested: ${lead.service || 'General Tech Consulting'}
- Inquiry Message: "${leadMessage}"

Please output exactly structured in this layout:
### ⚡ GHD Prospect Score: **[Score]/100** ([Hot / Warm / Cold] Prospect)

**Executive Summary Profile:**
[Write a summary under 50 words]

**Project Core Takeaways:**
1. [Bullet point 1]
2. [Bullet point 2]
3. [Bullet point 3]

**Actionable Next Steps:**
- [Action item 1]
- [Action item 2]`,
          context: 'Admin system Sales pipeline scorer'
        })
      });

      if (!response.ok) throw new Error('AI Scorer request failed');
      const data = await response.json();
      if (data.status === 'success' && data.data?.answer) {
        setAiReport(data.data.answer);
      } else {
        throw new Error('Invalid scorer schema');
      }
    } catch (err) {
      console.error('[AI Scorer Error]', err);
      setAiReport('❌ Failed to retrieve the AI Lead evaluation metrics. Please confirm Gemini configuration details in your system.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingLead) {
        await adminService.updateLeadStatus(editingLead.id || editingLead._id, formData.status);
      } else {
        await adminService.createLead(formData);
      }
      setIsModalOpen(false);
      setFormData({ name: '', email: '', phone: '', service: '', message: '', status: 'new' });
      await fetchLeads(); // Refresh the list
    } catch (err) {
      console.error('Failed to save lead:', err);
      alert('Failed to save lead');
    } finally {
      setSubmitting(false);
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
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Sales Pipeline</h2>
          <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-1">Manage prospects and close agency deals.</p>
        </div>
        <GlassButton icon={Plus} onClick={openCreateModal}>Add Lead</GlassButton>
      </div>

      {error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center gap-3">
          <AlertCircle size={20} />
          {error}
        </div>
      ) : (
        <GlassCard delay={0.1} className="flex-1 p-6 min-h-[500px]">
          <div className="flex items-center gap-2 mb-6 text-slate-700 dark:text-slate-300">
            <Kanban size={18} /> <span className="font-medium">Kanban Board</span>
          </div>
          
          <div className="flex gap-6 overflow-x-auto pb-4 h-[calc(100%-40px)] scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            {stages.map((stage) => {
              const stageLeads = leads.filter(l => l.status === stage);
              return (
                <div key={stage} className="flex-shrink-0 w-72 flex flex-col bg-slate-900/5 dark:bg-white/5 rounded-2xl p-4 border border-slate-900/5 dark:border-white/5">
                  <div className="flex justify-between items-center mb-4 px-2">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300">{formatStageName(stage)}</h3>
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 bg-black/30 px-2 py-1 rounded-full">
                      {stageLeads.length}
                    </span>
                  </div>
                  <div className="flex-1 space-y-3 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent">
                    {stageLeads.map(lead => (
                      <LeadCard key={lead.id || lead._id} lead={lead} onEdit={openEditModal} onDelete={handleDelete} onAiScore={handleAiScore} />
                    ))}
                    {stageLeads.length === 0 && (
                      <div className="text-center py-8 text-sm text-slate-600 border border-dashed border-slate-900/5 dark:border-white/5 rounded-xl">
                        No leads here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {/* Main Add/Edit Lead Modal */}
      <GlassModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingLead ? "Edit Lead Status" : "Add New Lead"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
            <input required type="text" name="name" value={formData.name} onChange={handleInputChange} disabled={!!editingLead} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50" placeholder="e.g. John Doe" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input required type="email" name="email" value={formData.email} onChange={handleInputChange} disabled={!!editingLead} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50" placeholder="john@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} disabled={!!editingLead} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50" placeholder="+123456789" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Service Requested</label>
            <select name="service" value={formData.service} onChange={handleInputChange} disabled={!!editingLead} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50">
              <option value="">Select a service</option>
              <option value="Web Development">Web Development</option>
              <option value="Mobile App">Mobile App</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="Consulting">Consulting</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
            <select name="status" value={formData.status} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          {!editingLead && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Initial Message</label>
              <textarea name="message" value={formData.message} onChange={handleInputChange} className="w-full h-24 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none" placeholder="Notes or message from the lead..." />
            </div>
          )}
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:text-white transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-slate-900 dark:text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50">
              {submitting ? 'Saving...' : (editingLead ? 'Update Status' : 'Add Lead')}
            </button>
          </div>
        </form>
      </GlassModal>

      {/* AI Lead Qualification Modal */}
      <GlassModal isOpen={isAiModalOpen} onClose={() => setIsAiModalOpen(false)} title="AI Lead Evaluation Report">
        <div className="space-y-4 text-slate-800 dark:text-slate-200">
          {isEvaluating ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
              <p className="text-sm font-medium text-slate-400">Gemini is analyzing lead information and scoring prospect...</p>
            </div>
          ) : (
            <div className="prose prose-invert max-w-none text-sm leading-relaxed p-2 bg-[#170e2f]/20 border border-purple-500/15 rounded-2xl">
              <ReactMarkdown>{aiReport}</ReactMarkdown>
            </div>
          )}
          <div className="pt-4 flex justify-end border-t border-white/10">
            <button type="button" onClick={() => setIsAiModalOpen(false)} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-slate-900 dark:text-white text-sm font-medium rounded-xl transition-colors">
              Close Report
            </button>
          </div>
        </div>
      </GlassModal>
    </div>
  );
};

export default AdminLeads;
