import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, AlertCircle, LayoutGrid } from 'lucide-react';
import GlassCard from '../../../components/ui/GlassCard';
import GlassButton from '../../../components/ui/GlassButton';
import GlassTable from '../../../components/ui/GlassTable';
import GlassModal from '../../../components/ui/GlassModal';
import { adminService } from '../../../services/adminService';
import CurriculumBuilder from './CourseBuilder/CurriculumBuilder';

const AdminCourses = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [editingCourseDetailsId, setEditingCourseDetailsId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    category: '',
    level: 'All Levels',
    duration: '',
    price: '',
    description: '',
    thumbnail: '',
    learningOutcomes: []
  });

  const handleOutcomeChange = (index, value) => {
    const newOutcomes = [...formData.learningOutcomes];
    newOutcomes[index] = value;
    setFormData({ ...formData, learningOutcomes: newOutcomes });
  };

  const addOutcome = () => setFormData({ ...formData, learningOutcomes: [...formData.learningOutcomes, ''] });
  const removeOutcome = (index) => setFormData({ ...formData, learningOutcomes: formData.learningOutcomes.filter((_, i) => i !== index) });

  const fetchCourses = async () => {
      try {
        setLoading(true);
        const data = await adminService.getCourses();
        setCourses(data.data?.courses || data.courses || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching courses:', err);
        setError('Failed to load courses.');
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingCourseDetailsId) {
        await adminService.updateCourse(editingCourseDetailsId, formData);
        setEditingCourseDetailsId(null);
      } else {
        await adminService.createCourse(formData);
      }
      setIsModalOpen(false);
      setFormData({ title: '', subtitle: '', category: '', level: 'All Levels', duration: '', price: '', description: '', thumbnail: '', learningOutcomes: [] });
      await fetchCourses(); 
    } catch (err) {
      console.error('Failed to save course:', err);
      alert('Failed to save course');
    } finally {
      setSubmitting(false);
    }
  };

  const togglePublish = async (courseId, currentStatus) => {
    try {
      await adminService.updateCourse(courseId, { isPublished: !currentStatus });
      await fetchCourses();
    } catch (err) {
      console.error('Failed to toggle status:', err);
      alert('Failed to toggle status');
    }
  };

  const filteredCourses = courses.filter(c => 
    c.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Course Title', accessor: 'title', cell: (row) => <span className="font-medium text-slate-800 dark:text-slate-200">{row.title}</span> },
    { header: 'Students', accessor: 'students', cell: (row) => <span>{row.enrollments?.length || 0}</span> },
    { header: 'Price', accessor: 'price', cell: (row) => <span>₦{row.price || 0}</span> },
    { header: 'Status', accessor: 'status', cell: (row) => (
      <button 
        onClick={() => togglePublish(row._id, row.isPublished)}
        className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-colors ${
          row.isPublished ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
        }`}
      >
        {row.isPublished ? 'Active' : 'Draft'}
      </button>
    )},
    { header: 'Actions', accessor: 'actions', cell: (row) => (
      <div className="flex items-center gap-2">
        <button 
          onClick={() => {
            setFormData({
              title: row.title || '',
              subtitle: row.subtitle || '',
              category: row.category || '',
              level: row.level || 'All Levels',
              duration: row.duration || '',
              price: row.price || '',
              description: row.description || '',
              thumbnail: row.image || '',
              learningOutcomes: row.learningOutcomes || []
            });
            setEditingCourseDetailsId(row._id);
            setIsModalOpen(true);
          }}
          className="p-1.5 text-slate-400 dark:text-slate-500 dark:text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors"
          title="Edit Course Details"
        >
          <Edit2 size={16} />
        </button>
        <button 
          onClick={() => setEditingCourseId(row._id)}
          className="p-1.5 text-slate-400 dark:text-slate-500 dark:text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-colors"
          title="Edit Curriculum"
        >
          <LayoutGrid size={16} />
        </button>
        <button className="p-1.5 text-slate-400 dark:text-slate-500 dark:text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
          <Trash2 size={16} />
        </button>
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

  if (editingCourseId) {
    const editingCourse = courses.find(c => c._id === editingCourseId);
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <button 
              onClick={() => setEditingCourseId(null)}
              className="text-sm text-indigo-400 hover:text-indigo-300 mb-2 flex items-center gap-1"
            >
              ← Back to Courses
            </button>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Editing: {editingCourse?.title}</h2>
          </div>
        </div>
        <CurriculumBuilder course={editingCourse} onUpdate={fetchCourses} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Course Management</h2>
          <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-1">Manage curriculum, pricing, and availability.</p>
        </div>
        <GlassButton icon={Plus} onClick={() => {
          setEditingCourseDetailsId(null);
          setFormData({ title: '', price: '', description: '', thumbnail: '' });
          setIsModalOpen(true);
        }}>Create Course</GlassButton>
      </div>

      {error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center gap-3">
          <AlertCircle size={20} />
          {error}
        </div>
      ) : (
        <GlassCard delay={0.1} className="p-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full sm:w-72">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 dark:text-slate-400" />
              <input 
                type="text" 
                placeholder="Search courses..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>
            <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-900/10 dark:bg-white/10 hover:text-slate-900 dark:text-white transition-colors">
              <Filter size={16} />
              Filters
            </button>
          </div>

          <GlassTable columns={columns} data={filteredCourses} />
        </GlassCard>
      )}

      <GlassModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCourseDetailsId ? "Edit Course Details" : "Create New Course"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Course Title</label>
            <input required type="text" name="title" value={formData.title} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="e.g. Advanced React Patterns" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subtitle</label>
            <input type="text" name="subtitle" value={formData.subtitle} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="Short description for hero section..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <input type="text" name="category" value={formData.category} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="e.g. Web Engineering" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Price (₦)</label>
              <input required type="number" name="price" value={formData.price} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="e.g. 50000" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Level</label>
              <select name="level" value={formData.level} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
                <option value="All Levels">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Duration text</label>
              <input type="text" name="duration" value={formData.duration} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="e.g. 12 Weeks" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Thumbnail URL (Optional)</label>
            <input type="url" name="thumbnail" value={formData.thumbnail} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="https://..." />
            {formData.thumbnail && (
              <div className="mt-2 rounded-xl overflow-hidden h-24 border border-slate-900/10 dark:border-white/10 bg-slate-900/5 dark:bg-white/5 relative">
                <img src={formData.thumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea required name="description" value={formData.description} onChange={handleInputChange} className="w-full h-24 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none" placeholder="Course overview..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 flex justify-between items-center">
              Learning Outcomes
              <button type="button" onClick={addOutcome} className="text-indigo-500 hover:text-indigo-400 text-xs font-semibold">+ Add Outcome</button>
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {formData.learningOutcomes.map((outcome, idx) => (
                <div key={idx} className="flex gap-2">
                  <input type="text" value={outcome} onChange={(e) => handleOutcomeChange(idx, e.target.value)} className="flex-1 px-3 py-1.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50" placeholder="What will they learn?" />
                  <button type="button" onClick={() => removeOutcome(idx)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-red-400/10 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {formData.learningOutcomes.length === 0 && <p className="text-xs text-slate-400">No learning outcomes added.</p>}
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:text-white transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-slate-900 dark:text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50">
              {submitting ? 'Saving...' : (editingCourseDetailsId ? 'Save Changes' : 'Create Course')}
            </button>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminCourses;
