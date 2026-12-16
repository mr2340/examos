import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism.js';
import vscDarkPlus from 'react-syntax-highlighter/dist/esm/styles/prism/vsc-dark-plus.js';
import './UpgradedClassroom.css';

export const UpgradedClassroom = ({ courseId, generatedCourseData, onBack, onExtendCourse }) => {
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('theory'); // 'theory', 'code', 'challenge', 'quiz'
  
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [isExtending, setIsExtending] = useState(false);
  
  // Track completed lessons by their unique ID or module_lesson index string
  const [completedLessons, setCompletedLessons] = useState(new Set());

  if (!generatedCourseData || !generatedCourseData.modules || generatedCourseData.modules.length === 0) {
    return <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading course data...</div>;
  }

  const currentModule = generatedCourseData.modules[activeModuleIndex];
  const currentLesson = currentModule?.lessons[activeLessonIndex];
  const currentLessonKey = `${activeModuleIndex}_${activeLessonIndex}`;
  const DynamicIcon = Icons[currentLesson?.iconName] || Icons.FileText;

  // Calculate Progress
  const totalLessons = generatedCourseData.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
  const progressPercent = totalLessons === 0 ? 0 : Math.round((completedLessons.size / totalLessons) * 100);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
  };

  const handleNextLesson = () => {
    // Intercept to force quiz if it hasn't been submitted yet
    if (currentLesson?.quiz && activeTab !== 'quiz' && !quizSubmitted) {
      setActiveTab('quiz');
      return;
    }

    // Auto-mark as complete when moving to next
    setCompletedLessons(prev => {
      const newSet = new Set(prev);
      newSet.add(currentLessonKey);
      return newSet;
    });

    setSelectedOption(null);
    setQuizSubmitted(false);
    setActiveTab('theory');
    
    if (activeLessonIndex < currentModule.lessons.length - 1) {
      setActiveLessonIndex(prev => prev + 1);
    } else if (activeModuleIndex < generatedCourseData.modules.length - 1) {
      setActiveModuleIndex(prev => prev + 1);
      setActiveLessonIndex(0);
    }
  };

  const toggleLessonComplete = () => {
    setCompletedLessons(prev => {
      const newSet = new Set(prev);
      if (newSet.has(currentLessonKey)) {
        newSet.delete(currentLessonKey);
      } else {
        newSet.add(currentLessonKey);
      }
      return newSet;
    });
  };

  const handleExtendClick = async () => {
    setIsExtending(true);
    await onExtendCourse(courseId);
    setIsExtending(false);
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  const MarkdownComponents = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      return !inline && match ? (
        <SyntaxHighlighter
          style={vscDarkPlus}
          language={match[1]}
          PreTag="div"
          customStyle={{ borderRadius: '8px', margin: '1.5rem 0' }}
          {...props}
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      ) : (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
  };

  return (
    <div className="uc-clean-container">
      {/* Header */}
      <header className="uc-clean-header">
        <div className="uc-header-left">
          <button onClick={onBack} className="uc-icon-btn">
             <Icons.ArrowLeft size={20} />
          </button>
          <div className="uc-logo-badge">
             <Icons.Cpu size={18} />
          </div>
          <span className="uc-brand-title">AI Tutor</span>
        </div>
        <div className="uc-header-right">
          <button onClick={handleDownloadPDF} className="uc-btn-outline" title="Print to PDF">
            <Icons.Download size={16} /> Export Course
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="uc-clean-layout">
        
        {/* Sidebar */}
        <aside className="uc-clean-sidebar">
          <div className="uc-sidebar-scroll">
            
            {/* Progress Tracker */}
            <div className="uc-progress-container">
              <div className="uc-progress-header">
                <span>Course Progress</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="uc-progress-bar-bg">
                <div className="uc-progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
              </div>
            </div>

            <h3 className="uc-sidebar-heading">Course Modules</h3>
            {generatedCourseData.modules.map((mod, mIndex) => (
              <div key={mod.moduleId || mIndex} className="uc-module-group">
                <div className="uc-module-title">
                  <span className="uc-module-num">{(mIndex + 1).toString().padStart(2, '0')}</span> 
                  {mod.moduleTitle}
                </div>
                <div className="uc-lesson-list">
                  {mod.lessons.map((les, lIndex) => {
                    const lessonKey = `${mIndex}_${lIndex}`;
                    const isActive = mIndex === activeModuleIndex && lIndex === activeLessonIndex;
                    const isCompleted = completedLessons.has(lessonKey);
                    
                    let btnClass = "uc-lesson-btn";
                    if (isActive) btnClass += " active";
                    if (isCompleted) btnClass += " completed";

                    return (
                      <button
                        key={les.lessonId || lIndex}
                        onClick={() => {
                          setActiveModuleIndex(mIndex);
                          setActiveLessonIndex(lIndex);
                          setActiveTab('theory');
                          setSelectedOption(null);
                          setQuizSubmitted(false);
                        }}
                        className={btnClass}
                      >
                        {isCompleted ? <Icons.CheckCircle size={14} /> : (isActive ? <Icons.CircleDot size={14} /> : <Icons.Circle size={14} />)}
                        <span className="uc-lesson-btn-text">{les.lessonTitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="uc-sidebar-footer">
            <button 
              onClick={handleExtendClick} 
              disabled={isExtending || !courseId}
              className="uc-extend-btn"
            >
              {isExtending ? <Icons.Loader className="spin" size={18} /> : <Icons.Sparkles size={18} />}
              {isExtending ? 'Generating...' : 'Generate More'}
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <main className="uc-clean-main">
          <div className="uc-content-container">
            
            <div className="uc-lesson-header">
              <div className="uc-lesson-icon">
                <DynamicIcon size={32} strokeWidth={1.5} />
              </div>
              <h2 className="uc-lesson-title">{currentLesson?.lessonTitle}</h2>
            </div>

            <div className="uc-tabs">
              <button onClick={() => handleTabSwitch('theory')} className={`uc-tab ${activeTab === 'theory' ? 'active' : ''}`}>
                <Icons.BookOpen size={16} /> Theory
              </button>
              <button onClick={() => handleTabSwitch('code')} className={`uc-tab ${activeTab === 'code' ? 'active' : ''}`}>
                <Icons.Code size={16} /> Code
              </button>
              <button onClick={() => handleTabSwitch('challenge')} className={`uc-tab ${activeTab === 'challenge' ? 'active' : ''}`}>
                <Icons.Terminal size={16} /> Challenge
              </button>
              {currentLesson?.quiz && (
                <button onClick={() => handleTabSwitch('quiz')} className={`uc-tab ${activeTab === 'quiz' ? 'active' : ''}`}>
                  <Icons.CheckSquare size={16} /> Quiz
                </button>
              )}
            </div>

            <div className="uc-card">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab + '_' + activeLessonIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === 'theory' && (
                    <div className="uc-content-section">
                      <div className="uc-content-body rich-text-markdown">
                        <ReactMarkdown components={MarkdownComponents}>{currentLesson?.theory || ''}</ReactMarkdown>
                      </div>
                    </div>
                  )}

                  {activeTab === 'code' && (
                    <div className="uc-content-section">
                      <div className="uc-code-header">
                        <span className="uc-code-filename"><Icons.File size={14} /> {currentLesson?.codeFile}</span>
                        <button onClick={() => navigator.clipboard.writeText(currentLesson?.codeBoilerplate)} className="uc-copy-btn">
                          <Icons.Copy size={14} /> Copy
                        </button>
                      </div>
                      <div style={{ marginTop: '0', borderRadius: '0 0 16px 16px', overflow: 'hidden' }}>
                        <SyntaxHighlighter language="javascript" style={vscDarkPlus} customStyle={{ margin: 0, padding: '1.5rem', background: 'var(--surface-card)' }}>
                          {currentLesson?.codeBoilerplate || ''}
                        </SyntaxHighlighter>
                      </div>
                    </div>
                  )}

                  {activeTab === 'challenge' && (
                    <div className="uc-content-section">
                      <div className="uc-content-body rich-text-markdown">
                        <ReactMarkdown components={MarkdownComponents}>{currentLesson?.practicalChallenge || ''}</ReactMarkdown>
                      </div>
                    </div>
                  )}

                  {activeTab === 'quiz' && currentLesson?.quiz && (
                    <div className="uc-quiz-section">
                      <h4 className="uc-quiz-question">{currentLesson.quiz.question}</h4>
                      <div className="uc-quiz-options">
                        {currentLesson.quiz.options.map((opt, idx) => {
                          const isSelected = selectedOption === idx;
                          let btnClass = "uc-quiz-btn";
                          if (isSelected) btnClass += " selected";
                          if (quizSubmitted) {
                            if (idx === currentLesson.quiz.correctAnswerIndex) btnClass += " correct";
                            else if (isSelected) btnClass += " incorrect";
                          }
                          return (
                            <button key={idx} disabled={quizSubmitted} onClick={() => setSelectedOption(idx)} className={btnClass}>
                              <span className="uc-quiz-letter">{String.fromCharCode(65 + idx)}</span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {!quizSubmitted ? (
                        <button disabled={selectedOption === null} onClick={() => setQuizSubmitted(true)} className="uc-btn-primary">
                          Submit Answer
                        </button>
                      ) : (
                        <div className="uc-quiz-feedback">
                          <strong>Feedback:</strong> {currentLesson.quiz.explanation}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            
            {/* Footer Navigation */}
            <div className="uc-lesson-footer">
              <button 
                onClick={toggleLessonComplete} 
                className={`uc-btn-complete ${completedLessons.has(currentLessonKey) ? 'completed-state' : ''}`}
              >
                {completedLessons.has(currentLessonKey) ? <><Icons.CheckCircle size={16}/> Completed</> : <><Icons.Circle size={16}/> Mark Complete</>}
              </button>
              
              <button onClick={handleNextLesson} className="uc-btn-secondary">
                 Continue to Next <Icons.ArrowRight size={16} />
              </button>
            </div>
            
          </div>
        </main>
      </div>
    </div>
  );
};
