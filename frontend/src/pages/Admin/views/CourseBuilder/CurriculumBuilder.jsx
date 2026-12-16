import React, { useState } from 'react';
import { Plus, GripVertical, ChevronDown, ChevronRight, Layout, PlayCircle } from 'lucide-react';
import LectureEditor from './LectureEditor';
import { adminService } from '../../../../services/adminService';

const CurriculumBuilder = ({ course, onUpdate }) => {
  const [expandedSection, setExpandedSection] = useState(null);
  const [activeLecture, setActiveLecture] = useState(null);
  const [isCreatingSection, setIsCreatingSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  
  const [isCreatingLecture, setIsCreatingLecture] = useState(null); // stores sectionId
  const [newLectureTitle, setNewLectureTitle] = useState('');
  const [newLectureType, setNewLectureType] = useState('VIDEO');

  // Drag & Drop State
  const [draggedSectionIndex, setDraggedSectionIndex] = useState(null);
  const [draggedLecture, setDraggedLecture] = useState(null); // { sectionId, lectureIndex }

  const handleAddSection = async (e) => {
    e.preventDefault();
    try {
      await adminService.createSection(course.id, { title: newSectionTitle, orderIndex: course.sections?.length || 0 });
      setNewSectionTitle('');
      setIsCreatingSection(false);
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLecture = async (e, sectionId, currentLecturesCount) => {
    e.preventDefault();
    try {
      await adminService.createLecture(course.id, sectionId, { 
        title: newLectureTitle, 
        type: newLectureType,
        orderIndex: currentLecturesCount 
      });
      setNewLectureTitle('');
      setIsCreatingLecture(null);
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  // Drag & Drop Handlers for Sections
  const handleSectionDrop = async (dropIndex) => {
    if (draggedSectionIndex === null || draggedSectionIndex === dropIndex) return;
    
    const newSections = [...course.sections];
    const [dragged] = newSections.splice(draggedSectionIndex, 1);
    newSections.splice(dropIndex, 0, dragged);
    
    // Optimistic UI update could go here, but we'll wait for API for simplicity
    const items = newSections.map((sec, idx) => ({ id: sec.id, orderIndex: idx }));
    try {
      await adminService.reorderCurriculum(course.id, 'SECTION', items);
      onUpdate();
    } catch(err) { console.error('Failed to reorder sections', err); }
    setDraggedSectionIndex(null);
  };

  // Drag & Drop Handlers for Lectures
  const handleLectureDrop = async (targetSectionId, dropIndex) => {
    if (!draggedLecture || (draggedLecture.sectionId === targetSectionId && draggedLecture.lectureIndex === dropIndex)) return;
    
    const sourceSection = course.sections.find(s => s.id === draggedLecture.sectionId);
    const targetSection = course.sections.find(s => s.id === targetSectionId);
    
    if (draggedLecture.sectionId !== targetSectionId) {
       // Advanced: Moving across sections. Let's skip cross-section drag and drop for now
       // to keep it bug-free, or we'd need a backend endpoint for reassigning sectionId.
       return;
    }

    const newLectures = [...sourceSection.lectures];
    const [dragged] = newLectures.splice(draggedLecture.lectureIndex, 1);
    newLectures.splice(dropIndex, 0, dragged);

    const items = newLectures.map((lec, idx) => ({ id: lec.id, orderIndex: idx }));
    try {
      await adminService.reorderCurriculum(course.id, 'LECTURE', items);
      onUpdate();
    } catch(err) { console.error('Failed to reorder lectures', err); }
    setDraggedLecture(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-900/10 dark:border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Curriculum Structure</h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-1">Drag and drop to reorder. Click a lecture to edit content.</p>
        </div>
        <button 
          onClick={() => setIsCreatingSection(true)}
          className="bg-slate-900/10 dark:bg-white/10 hover:bg-slate-900/20 dark:bg-white/20 text-slate-900 dark:text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 border border-slate-900/5 dark:border-white/5"
        >
          <Plus className="w-4 h-4" />
          Add Section
        </button>
      </div>

      {isCreatingSection && (
        <form onSubmit={handleAddSection} className="bg-white/60 dark:bg-black/20 border border-indigo-500/30 rounded-xl p-4 flex gap-3 animate-in slide-in-from-top-2">
          <input 
            autoFocus
            type="text" 
            placeholder="Section Title (e.g. Week 1: Introduction)"
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            className="flex-1 bg-white/80 dark:bg-black/40 border border-slate-900/10 dark:border-white/10 rounded-lg px-4 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50"
            required
          />
          <button type="button" onClick={() => setIsCreatingSection(false)} className="text-slate-400 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white px-3 text-sm">Cancel</button>
          <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-slate-900 dark:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">Save Section</button>
        </form>
      )}

      <div className="space-y-4">
        {course.sections?.map((section, sIdx) => (
          <div 
            key={section.id} 
            draggable
            onDragStart={() => setDraggedSectionIndex(sIdx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleSectionDrop(sIdx)}
            className="bg-white/[0.03] border border-slate-900/10 dark:border-white/10 rounded-xl overflow-hidden transition-all"
          >
            {/* Section Header */}
            <div 
              className="flex items-center gap-3 p-4 cursor-pointer hover:bg-white/[0.02]"
              onClick={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
            >
              <div className="cursor-grab active:cursor-grabbing text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:text-slate-300">
                <GripVertical className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layout className="w-4 h-4 text-indigo-400" />
                  {section.title}
                </h4>
                <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-0.5">{section.lectures?.length || 0} Lectures</p>
              </div>
              <div className="text-slate-400 dark:text-slate-500 dark:text-slate-400">
                {expandedSection === section.id ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </div>
            </div>

            {/* Section Body (Lectures) */}
            {expandedSection === section.id && (
              <div className="border-t border-slate-900/5 dark:border-white/5 bg-white/60 dark:bg-black/20 p-2 space-y-1">
                {section.lectures?.map((lecture, lIdx) => (
                  <div 
                    key={lecture.id}
                    draggable
                    onDragStart={(e) => {
                      e.stopPropagation(); // prevent section drag
                      setDraggedLecture({ sectionId: section.id, lectureIndex: lIdx });
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.stopPropagation();
                      handleLectureDrop(section.id, lIdx);
                    }}
                  >
                    <div 
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${activeLecture === lecture.id ? 'bg-indigo-500/10 border border-indigo-500/20' : 'hover:bg-slate-900/5 dark:bg-white/5 border border-transparent'}`}
                      onClick={() => setActiveLecture(activeLecture === lecture.id ? null : lecture.id)}
                    >
                      <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 dark:text-slate-500 dark:text-slate-400">
                        <GripVertical className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{lecture.title}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-semibold tracking-wider uppercase bg-slate-900/10 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full">
                            {lecture.type}
                          </span>
                          {!lecture.isPublished && (
                            <span className="text-[10px] font-semibold tracking-wider uppercase bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
                              Draft
                            </span>
                          )}
                        </div>
                      </div>
                      <PlayCircle className={`w-4 h-4 ${activeLecture === lecture.id ? 'text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                    </div>

                    {/* Expand Lecture Editor inline */}
                    {activeLecture === lecture.id && (
                      <LectureEditor courseId={course.id} lecture={lecture} onUpdate={onUpdate} />
                    )}
                  </div>
                ))}

                {/* Add Lecture Button / Form */}
                {isCreatingLecture === section.id ? (
                  <form onSubmit={(e) => handleAddLecture(e, section.id, section.lectures?.length || 0)} className="bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 rounded-lg p-3 mt-2 flex gap-3 animate-in slide-in-from-top-2">
                    <select 
                      value={newLectureType}
                      onChange={(e) => setNewLectureType(e.target.value)}
                      className="bg-white/80 dark:bg-black/40 border border-slate-900/10 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50"
                    >
                      <option value="VIDEO">Video</option>
                      <option value="ARTICLE">Article</option>
                      <option value="QUIZ">Quiz</option>
                    </select>
                    <input 
                      autoFocus
                      type="text" 
                      placeholder="Lecture Title"
                      value={newLectureTitle}
                      onChange={(e) => setNewLectureTitle(e.target.value)}
                      className="flex-1 bg-white/80 dark:bg-black/40 border border-slate-900/10 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50"
                      required
                    />
                    <button type="button" onClick={() => setIsCreatingLecture(null)} className="text-slate-400 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white px-2 text-sm">Cancel</button>
                    <button type="submit" className="bg-slate-900/10 dark:bg-white/10 hover:bg-slate-900/20 dark:bg-white/20 text-slate-900 dark:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">Add</button>
                  </form>
                ) : (
                  <button 
                    onClick={() => setIsCreatingLecture(section.id)}
                    className="w-full mt-2 flex items-center justify-center gap-2 py-3 border border-dashed border-slate-900/10 dark:border-white/10 rounded-lg text-sm font-medium text-slate-400 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white hover:border-slate-900/20 dark:border-white/20 hover:bg-white/[0.02] transition-all"
                  >
                    <Plus className="w-4 h-4" /> Add Lecture
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {course.sections?.length === 0 && !isCreatingSection && (
          <div className="text-center py-12 bg-white/60 dark:bg-black/20 border border-slate-900/5 dark:border-white/5 rounded-xl">
            <Layout className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-medium text-slate-900 dark:text-white mb-1">No Curriculum Yet</h4>
            <p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-400 mb-4">Start by adding your first section to outline the course.</p>
            <button 
              onClick={() => setIsCreatingSection(true)}
              className="bg-indigo-500 hover:bg-indigo-600 text-slate-900 dark:text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add First Section
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurriculumBuilder;
