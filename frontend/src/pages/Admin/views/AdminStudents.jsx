import React, { useState, useEffect } from 'react';
import { Mail, MoreVertical, Search, UserPlus, AlertCircle, Edit2, Shield, Trash2 } from 'lucide-react';
import GlassCard from '../../../components/ui/GlassCard';
import GlassButton from '../../../components/ui/GlassButton';
import GlassTable from '../../../components/ui/GlassTable';
import GlassModal from '../../../components/ui/GlassModal';
import { adminService } from '../../../services/adminService';

const AdminStudents = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [activeStudent, setActiveStudent] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [actionLoading, setActionLoading] = useState(false);

  // Dropdown state
  const [openDropdown, setOpenDropdown] = useState(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await adminService.getStudents();
      setStudents(res.data || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError('Failed to load students directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.email.toLowerCase().includes(searchTerm.toLowerCase());
    if (filter === 'Active') return matchesSearch && s.active;
    if (filter === 'Inactive') return matchesSearch && !s.active;
    return matchesSearch;
  });

  const columns = [
    { header: 'Student Name', accessor: 'name', cell: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full flex-shrink-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center font-bold text-indigo-300 border border-indigo-500/20">
          {row.name ? row.name.charAt(0).toUpperCase() : '?'}
        </div>
        <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{row.name}</span>
      </div>
    )},
    { header: 'Email', accessor: 'email', cell: (row) => <span className="text-slate-400 dark:text-slate-500 dark:text-slate-400 truncate max-w-[200px] block">{row.email}</span> },
    { header: 'Courses', accessor: 'courses', cell: (row) => <span>{row.courses} Enrolled</span> },
    { header: 'Progress', accessor: 'progress', cell: (row) => (
      <div className="flex items-center gap-2">
        <div className="w-16 bg-slate-900/10 dark:bg-white/10 rounded-full h-1.5">
          <div className="bg-indigo-400 h-1.5 rounded-full" style={{ width: `${row.progress || 0}%` }}></div>
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-400">{row.progress || 0}%</span>
      </div>
    )},
    { header: 'Status', accessor: 'status', cell: (row) => (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${
        row.active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 dark:text-slate-500 dark:text-slate-400 border-slate-500/20'
      }`}>
        {row.active ? 'Active' : 'Inactive'}
      </span>
    )},
    { header: 'Actions', accessor: 'actions', cell: (row) => (
      <div className="flex items-center gap-2">
        <button 
          onClick={() => {
            setModalMode('edit');
            setActiveStudent(row);
            setFormData({ name: row.name, email: row.email, password: '' });
            setIsModalOpen(true);
          }}
          className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors"
          title="Edit Student"
        >
          <Edit2 size={16} />
        </button>
        <button 
          onClick={() => handleToggleStatus(row._id)}
          className={`p-1.5 rounded-lg transition-colors ${row.active ? 'text-slate-400 hover:text-amber-400 hover:bg-amber-400/10' : 'text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10'}`}
          title={row.active ? "Deactivate" : "Activate"}
        >
          <Shield size={16} />
        </button>
        <button 
          onClick={() => handleDelete(row._id)}
          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          title="Delete Student"
        >
          <Trash2 size={16} />
        </button>
      </div>
    )}
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      if (modalMode === 'add') {
        await adminService.createStudent(formData);
      } else {
        await adminService.updateStudent(activeStudent._id, formData);
      }
      setIsModalOpen(false);
      fetchStudents();
    } catch (err) {
      console.error(err);
      alert('Failed to save student: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await adminService.toggleStudentActive(id);
      fetchStudents();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try {
      await adminService.deleteStudent(id);
      fetchStudents();
    } catch (err) {
      console.error(err);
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
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Student Directory</h2>
          <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-1">Manage enrollments, track progress, and communicate.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <GlassButton variant="secondary" icon={Mail}>Email All</GlassButton>
          <GlassButton 
            icon={UserPlus} 
            onClick={() => {
              setModalMode('add');
              setFormData({ name: '', email: '', password: '' });
              setIsModalOpen(true);
            }}
          >
            Add Student
          </GlassButton>
        </div>
      </div>

      {error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center gap-3">
          <AlertCircle size={20} />
          {error}
        </div>
      ) : (
        <GlassCard delay={0.1} className="p-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
            <div className="relative w-full lg:w-80">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 dark:text-slate-400" />
              <input 
                type="text" 
                placeholder="Search by name or email..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {['All', 'Active', 'Inactive'].map(f => (
                <span 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-sm cursor-pointer transition-colors ${
                    filter === f 
                      ? 'bg-indigo-500/20 border border-indigo-500/30 text-indigo-300' 
                      : 'bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-900/10 dark:bg-white/10'
                  }`}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          <GlassTable columns={columns} data={filteredStudents} />
        </GlassCard>
      )}

      {/* CRUD Modal */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Add New Student' : 'Edit Student'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
            <input 
              type="text" 
              required 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
            <input 
              type="email" 
              required 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {modalMode === 'add' ? 'Password' : 'New Password (Optional)'}
            </label>
            <input 
              type="password" 
              required={modalMode === 'add'} 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-slate-900/10 dark:border-white/10">
            <GlassButton type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" disabled={actionLoading}>
              {actionLoading ? 'Saving...' : 'Save Student'}
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminStudents;
