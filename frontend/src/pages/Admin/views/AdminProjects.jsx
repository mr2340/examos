import React, { useState, useEffect } from 'react';
import { Plus, Search, CheckCircle, Clock, XCircle, LayoutGrid, AlertCircle, Edit2, Trash2 } from 'lucide-react';
import GlassCard from '../../../components/ui/GlassCard';
import GlassButton from '../../../components/ui/GlassButton';
import GlassTable from '../../../components/ui/GlassTable';
import GlassModal from '../../../components/ui/GlassModal';
import { adminService } from '../../../services/adminService';

const AdminProjects = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    category: '',
    description: '',
    progress: 0,
    url: ''
  });

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const data = await adminService.getProjects();
      setProjects(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError('Failed to load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData({ name: '', industry: '', category: '', description: '', progress: 0, url: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name || '',
      industry: project.industry || '',
      category: project.category || '',
      description: project.description || '',
      progress: project.progress || 0,
      url: project.url || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await adminService.deleteProject(id);
      await fetchProjects();
    } catch (err) {
      console.error('Failed to delete project:', err);
      alert('Failed to delete project');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingProject) {
        await adminService.updateProject(editingProject._id || editingProject.id, formData);
      } else {
        await adminService.createProject(formData);
      }
      setIsModalOpen(false);
      setFormData({ name: '', industry: '', category: '', description: '', progress: 0, url: '' });
      await fetchProjects(); // Refresh the list
    } catch (err) {
      console.error('Failed to save project:', err);
      alert('Failed to save project');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.client && p.client.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Status computation for DB models that might not have a strict status string
  const getStatus = (p) => {
    if (p.progress === 100) return 'Completed';
    if (p.progress > 0) return 'In Progress';
    return 'Pending';
  };

  const columns = [
    { header: 'Project Name', accessor: 'name', cell: (row) => <span className="font-medium text-slate-800 dark:text-slate-200">{row.name}</span> },
    { header: 'Industry/Category', accessor: 'category', cell: (row) => <span className="text-slate-400 dark:text-slate-500 dark:text-slate-400">{row.industry || 'Tech'} - {row.category}</span> },
    { header: 'Progress', accessor: 'progress', cell: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-full bg-slate-900/10 dark:bg-white/10 rounded-full h-2 min-w-[80px]">
          <div 
            className={`h-2 rounded-full ${row.progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`} 
            style={{ width: `${row.progress}%` }}
          ></div>
        </div>
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300 w-8">{row.progress}%</span>
      </div>
    )},
    { header: 'Status', accessor: 'status', cell: (row) => {
      const status = getStatus(row);
      const getStatusColor = (s) => {
        switch(s) {
          case 'Completed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
          case 'In Progress': return 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20';
          case 'Pending': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
          default: return 'text-slate-400 dark:text-slate-500 dark:text-slate-400 bg-slate-400/10 border-slate-400/20';
        }
      };
      const getStatusIcon = (s) => {
        switch(s) {
          case 'Completed': return <CheckCircle size={14} className="mr-1" />;
          case 'In Progress': return <Clock size={14} className="mr-1" />;
          case 'Pending': return <XCircle size={14} className="mr-1" />;
          default: return null;
        }
      };
      return (
        <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(status)}`}>
          {getStatusIcon(status)} {status}
        </span>
      );
    }},
    { header: 'Actions', accessor: 'actions', cell: (row) => (
      <div className="flex items-center gap-2">
        <button onClick={() => openEditModal(row)} className="p-1.5 text-slate-400 hover:text-indigo-400 transition-colors"><Edit2 size={16} /></button>
        <button onClick={() => handleDelete(row._id || row.id)} className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
      </div>
    )}
  ];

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
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Project Management</h2>
          <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-1">Track agency projects, milestones, and client deliverables.</p>
        </div>
        <GlassButton icon={Plus} onClick={openCreateModal}>New Project</GlassButton>
      </div>

      {error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center gap-3">
          <AlertCircle size={20} />
          {error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <GlassCard delay={0.1} className="p-5 flex items-center gap-4">
              <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-400 border border-indigo-500/20"><LayoutGrid size={24} /></div>
              <div><p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-400">Total Projects</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{projects.length}</p></div>
            </GlassCard>
            <GlassCard delay={0.2} className="p-5 flex items-center gap-4">
              <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-400 border border-emerald-500/20"><CheckCircle size={24} /></div>
              <div><p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-400">Completed</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{projects.filter(p => p.progress === 100).length}</p></div>
            </GlassCard>
            <GlassCard delay={0.3} className="p-5 flex items-center gap-4">
              <div className="p-3 bg-amber-500/20 rounded-xl text-amber-400 border border-amber-500/20"><Clock size={24} /></div>
              <div><p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-400">In Progress</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{projects.filter(p => p.progress > 0 && p.progress < 100).length}</p></div>
            </GlassCard>
          </div>

          <GlassCard delay={0.4} className="p-6">
            <div className="relative w-full sm:w-72 mb-6">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 dark:text-slate-400" />
              <input 
                type="text" 
                placeholder="Search projects..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>
            <GlassTable columns={columns} data={filteredProjects} />
          </GlassCard>
        </>
      )}

      <GlassModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProject ? "Edit Project" : "Create New Project"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Project Name</label>
            <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="e.g. DosePal App" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Industry</label>
              <input type="text" name="industry" value={formData.industry} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="e.g. HealthTech" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <input type="text" name="category" value={formData.category} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="e.g. Mobile App" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Live URL (Optional)</label>
            <input type="url" name="url" value={formData.url} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="https://..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Progress: {formData.progress}%</label>
            <input type="range" name="progress" min="0" max="100" value={formData.progress} onChange={handleInputChange} className="w-full accent-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea required name="description" value={formData.description} onChange={handleInputChange} className="w-full h-24 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none" placeholder="Brief overview of the project..." />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:text-white transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-slate-900 dark:text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50">
              {submitting ? 'Saving...' : (editingProject ? 'Save Changes' : 'Create Project')}
            </button>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminProjects;
