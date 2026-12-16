import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Video, FileText, ChevronDown, ChevronRight, Layers, Layout, RefreshCw } from 'lucide-react';
import apiService from '../services/api';
import { useAuth } from '../context/AuthContext';
import './CurriculumBuilder.css';

const CurriculumBuilder = () => {
  const { token, user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [expandedModules, setExpandedModules] = useState({});

  // Form States
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);

  const [courseForm, setCourseForm] = useState({ title: '', description: '', price: 0, thumbnail: '' });
  const [moduleForm, setModuleForm] = useState({ title: '', sequence: 1 });
  const [lessonForm, setLessonForm] = useState({ title: '', content: '', videoUrl: '', sequence: 1, moduleId: null });

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const data = await apiService.getCourses();
      setCourses(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await apiService.createCourse({ ...courseForm, price: parseFloat(courseForm.price) }, token);
      setShowCourseModal(false);
      setCourseForm({ title: '', description: '', price: 0, thumbnail: '' });
      fetchCourses();
    } catch (err) {
      alert('Failed to create course');
    }
  };

  const handleCreateModule = async (e) => {
    e.preventDefault();
    try {
      await apiService.createModule(selectedCourse._id, { ...moduleForm, sequence: parseInt(moduleForm.sequence) }, token);
      setShowModuleModal(false);
      setModuleForm({ title: '', sequence: 1 });
      fetchCourseDetails(selectedCourse._id); // Refresh active course
    } catch (err) {
      alert('Failed to create module');
    }
  };

  const handleCreateLesson = async (e) => {
    e.preventDefault();
    try {
      await apiService.createLesson(lessonForm.moduleId, { 
        title: lessonForm.title, 
        content: lessonForm.content, 
        videoUrl: lessonForm.videoUrl, 
        sequence: parseInt(lessonForm.sequence) 
      }, token);
      setShowLessonModal(false);
      setLessonForm({ title: '', content: '', videoUrl: '', sequence: 1, moduleId: null });
      fetchCourseDetails(selectedCourse._id); // Refresh active course
    } catch (err) {
      alert('Failed to create lesson');
    }
  };

  const fetchCourseDetails = async (id) => {
    try {
      const data = await apiService.getCourseById(id);
      setSelectedCourse(data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleModule = (modId) => {
    setExpandedModules(prev => ({ ...prev, [modId]: !prev[modId] }));
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Are you sure? This will delete all modules and lessons inside this course.")) return;
    try {
      await apiService.deleteCourse(id, token);
      fetchCourses();
      if (selectedCourse && selectedCourse._id === id) setSelectedCourse(null);
    } catch (err) {
      alert('Failed to delete course');
    }
  };

  if (loading && courses.length === 0) return <div style={{ padding: '2rem', color: '#fff' }}><RefreshCw className="spinner" /> Loading Architect...</div>;

  return (
    <div className="curriculum-builder">
      {/* Sidebar: Course List */}
      <div className="cb-sidebar">
        <div className="cb-header">
          <h3>Course Directory</h3>
          <button className="btn btn-primary cb-add-btn" onClick={() => setShowCourseModal(true)}>
            <Plus size={16} /> New Course
          </button>
        </div>
        
        <div className="cb-course-list">
          {courses.map(course => (
            <div 
              key={course._id} 
              className={`cb-course-card ${selectedCourse?._id === course._id ? 'active' : ''}`}
              onClick={() => fetchCourseDetails(course._id)}
            >
              <div className="cb-course-info">
                <Layout size={18} className="cb-icon" />
                <span>{course.title}</span>
              </div>
              {user?.role === 'ADMIN' && (
                <button className="cb-delete-btn" onClick={(e) => { e.stopPropagation(); handleDeleteCourse(course._id); }}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
          {courses.length === 0 && <p className="cb-empty">No courses found.</p>}
        </div>
      </div>

      {/* Main Panel: Module & Lesson Builder */}
      <div className="cb-main">
        {!selectedCourse ? (
          <div className="cb-placeholder">
            <Layers size={48} />
            <h2>Select a Course to Build Curriculum</h2>
            <p>Construct modules, upload lessons, and sequence your curriculum dynamically.</p>
          </div>
        ) : (
          <div className="cb-workspace">
            <div className="cb-workspace-header">
              <h2>{selectedCourse.title}</h2>
              <button className="btn btn-outline" onClick={() => setShowModuleModal(true)}>
                <Plus size={16} /> Add Module
              </button>
            </div>

            <div className="cb-modules">
              {selectedCourse.modules && selectedCourse.modules.length > 0 ? (
                selectedCourse.modules.map(mod => (
                  <div key={mod.id} className="cb-module-container">
                    <div className="cb-module-header" onClick={() => toggleModule(mod.id)}>
                      <div className="cb-module-title">
                        {expandedModules[mod.id] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        <h4>Module {mod.sequence}: {mod.title}</h4>
                      </div>
                      <button 
                        className="btn btn-sm btn-primary" 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setLessonForm({ ...lessonForm, moduleId: mod.id, sequence: mod.lessons.length + 1 }); 
                          setShowLessonModal(true); 
                        }}
                      >
                        <Plus size={14} /> Add Lesson
                      </button>
                    </div>

                    <AnimatePresence>
                      {expandedModules[mod.id] && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="cb-lessons-list"
                        >
                          {mod.lessons.length === 0 ? (
                            <p className="cb-empty" style={{ padding: '1rem' }}>No lessons constructed yet.</p>
                          ) : (
                            mod.lessons.map(lesson => (
                              <div key={lesson.id} className="cb-lesson-item">
                                <div className="cb-lesson-info">
                                  {lesson.videoUrl ? <Video size={16} /> : <FileText size={16} />}
                                  <span>{lesson.sequence}. {lesson.title}</span>
                                </div>
                                <div className="cb-lesson-actions">
                                  <button className="cb-icon-btn"><Edit2 size={14} /></button>
                                  <button className="cb-icon-btn cb-danger"><Trash2 size={14} /></button>
                                </div>
                              </div>
                            ))
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))
              ) : (
                <div className="cb-empty-state">
                  <p>No modules exist for this course yet. Start by adding a module.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCourseModal && (
        <div className="cb-modal-overlay">
          <div className="cb-modal">
            <h3>Initialize New Course</h3>
            <form onSubmit={handleCreateCourse}>
              <input required type="text" placeholder="Course Title" value={courseForm.title} onChange={e => setCourseForm({...courseForm, title: e.target.value})} />
              <textarea required placeholder="Description" value={courseForm.description} onChange={e => setCourseForm({...courseForm, description: e.target.value})} />
              <input type="number" placeholder="Price (0 for Free)" value={courseForm.price} onChange={e => setCourseForm({...courseForm, price: e.target.value})} />
              <input type="text" placeholder="Thumbnail Image URL" value={courseForm.thumbnail} onChange={e => setCourseForm({...courseForm, thumbnail: e.target.value})} />
              <div className="cb-modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowCourseModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Course</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showModuleModal && (
        <div className="cb-modal-overlay">
          <div className="cb-modal">
            <h3>Construct Module</h3>
            <form onSubmit={handleCreateModule}>
              <input required type="text" placeholder="Module Title" value={moduleForm.title} onChange={e => setModuleForm({...moduleForm, title: e.target.value})} />
              <input required type="number" placeholder="Sequence Order" value={moduleForm.sequence} onChange={e => setModuleForm({...moduleForm, sequence: e.target.value})} />
              <div className="cb-modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowModuleModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Module</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLessonModal && (
        <div className="cb-modal-overlay">
          <div className="cb-modal">
            <h3>Add Lesson Content</h3>
            <form onSubmit={handleCreateLesson}>
              <input required type="text" placeholder="Lesson Title" value={lessonForm.title} onChange={e => setLessonForm({...lessonForm, title: e.target.value})} />
              <textarea required placeholder="Markdown Content / Text" value={lessonForm.content} onChange={e => setLessonForm({...lessonForm, content: e.target.value})} style={{ minHeight: '100px' }} />
              <input type="text" placeholder="Pre-signed CDN Video URL (e.g., S3/Cloudinary/Mux)" value={lessonForm.videoUrl} onChange={e => setLessonForm({...lessonForm, videoUrl: e.target.value})} />
              <input required type="number" placeholder="Sequence Order" value={lessonForm.sequence} onChange={e => setLessonForm({...lessonForm, sequence: e.target.value})} />
              <div className="cb-modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowLessonModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Upload Lesson</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CurriculumBuilder;
