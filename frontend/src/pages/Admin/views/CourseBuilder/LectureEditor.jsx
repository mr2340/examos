import React, { useState } from 'react';
import { Video, AlignLeft, HelpCircle, Save, CheckCircle2, Sparkles, Loader2 } from 'lucide-react';
import AttachmentManager from './AttachmentManager';
import { adminService } from '../../../../services/adminService';

const LectureEditor = ({ courseId, lecture, onUpdate }) => {
  const [content, setContent] = useState(lecture.content || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Video Mode State
  const [uploadProgress, setUploadProgress] = useState(0);

  const simulateVideoUpload = () => {
    if (uploadProgress > 0) return;
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          // Simulate saving video url to lecture content
          adminService.updateLecture(courseId, lecture.id, { content: 'https://video.bunnycdn.com/play/1234' }).then(() => {
             // Let the parent know
             onUpdate();
             setTimeout(() => setUploadProgress(0), 1000);
          });
          return 100;
        }
        return prev + 20;
      });
    }, 500);
  };

  // Quiz Mode State
  const [questions, setQuestions] = useState(lecture.quizQuestions || []);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newOptions, setNewOptions] = useState([{ text: '', isCorrect: true }, { text: '', isCorrect: false }]);

  const handleAiGenerateArticle = async () => {
    setIsAiGenerating(true);
    try {
      const token = localStorage.getItem('ghd_token') || localStorage.getItem('token');
      const response = await fetch('/api/ai/lessons/generate-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          stepId: lecture.id,
          lessonTitle: lecture.title || 'Untitled Lecture',
          topic: lecture.title || 'Advanced Coding Concept'
        })
      });

      if (!response.ok) throw new Error('AI Generation failed');
      const data = await response.json();
      if (data.status === 'success' && data.data?.step?.content) {
        setContent(data.data.step.content);
      }
    } catch (err) {
      console.error('[AI Article Gen Error]', err);
      alert('AI Article Generation failed. Ensure Gemini API keys are configured in your backend environment.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleAiGenerateQuiz = async () => {
    setIsAiGenerating(true);
    try {
      const token = localStorage.getItem('ghd_token') || localStorage.getItem('token');
      // Use lecture content if available, else a fallback summary
      const contextTheory = content || `This lecture is about ${lecture.title || 'coding concepts'}`;
      
      const response = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          theory: contextTheory,
          lessonTitle: lecture.title || 'Lecture Quiz'
        })
      });

      if (!response.ok) throw new Error('AI Quiz Generation failed');
      const data = await response.json();
      if (data.status === 'success' && Array.isArray(data.data?.quiz)) {
        // Automatically save each generated question to the lecture's quiz curriculum
        for (const q of data.data.quiz) {
          const payload = {
            questionText: q.question,
            points: 1,
            options: q.options.map((optText, idx) => ({
              optionText: optText,
              isCorrect: idx === q.correctAnswerIndex
            }))
          };
          await adminService.createQuizQuestion(courseId, lecture.id, payload);
        }
        onUpdate();
        alert('Successfully generated 4 quiz questions using Gemini!');
      }
    } catch (err) {
      console.error('[AI Quiz Gen Error]', err);
      alert('AI Quiz Generation failed. Ensure Gemini API keys are configured.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSaveContent = async () => {
    setIsSaving(true);
    try {
      await adminService.updateLecture(courseId, lecture.id, { content });
      onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        questionText: newQuestionText,
        points: 1,
        options: newOptions.map(o => ({ optionText: o.text, isCorrect: o.isCorrect }))
      };
      await adminService.createQuizQuestion(courseId, lecture.id, payload);
      setNewQuestionText('');
      setNewOptions([{ text: '', isCorrect: true }, { text: '', isCorrect: false }]);
      onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddAttachment = async (attachmentData) => {
    try {
      await adminService.addAttachment(courseId, lecture.id, attachmentData);
      onUpdate();
    } catch (err) {
      console.error('Failed to add attachment', err);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    try {
      await adminService.deleteAttachment(courseId, lecture.id, attachmentId);
      onUpdate();
    } catch (err) {
      console.error('Failed to delete attachment', err);
    }
  };

  const renderVideoMode = () => (
    <div className="space-y-4">
      <div 
        onClick={simulateVideoUpload}
        className="border-2 border-dashed border-slate-900/20 dark:border-white/20 rounded-xl p-8 text-center hover:bg-slate-900/5 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
      >
        <Video className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
          {uploadProgress > 0 ? 'Uploading...' : 'Click or drag video to upload to Bunny.net'}
        </h4>
        <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-400">Supports MP4, MOV up to 4GB</p>
        
        {uploadProgress > 0 && (
          <div className="mt-4 w-full max-w-xs mx-auto bg-white/80 dark:bg-black/40 rounded-full h-2">
            <div 
              className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        )}
      </div>
      
      {lecture.content && lecture.content.includes('bunnycdn') && (
        <div className="flex items-center gap-2 text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-lg text-sm">
          <CheckCircle2 className="w-4 h-4" />
          Video Encoded and Ready on Edge Network
        </div>
      )}
    </div>
  );

  const renderArticleMode = () => (
    <div className="space-y-4">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write your article in Markdown..."
        className="w-full h-48 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl p-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50 resize-y font-mono"
      />
      <div className="flex justify-between items-center">
        <button 
          onClick={handleAiGenerateArticle}
          disabled={isAiGenerating}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {isAiGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {isAiGenerating ? 'Generating...' : 'AI Generate Article'}
        </button>
        <button 
          onClick={handleSaveContent}
          disabled={isSaving}
          className="bg-indigo-500 hover:bg-indigo-600 text-slate-900 dark:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save Content'}
        </button>
      </div>
    </div>
  );

  const renderQuizMode = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl">
        <div>
          <h4 className="text-xs font-black uppercase text-indigo-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Gemini Quiz Generator
          </h4>
          <p className="text-[10px] text-slate-400 mt-0.5">Generate a complete 4-question quiz based on the current lecture content.</p>
        </div>
        <button 
          type="button"
          onClick={handleAiGenerateQuiz}
          disabled={isAiGenerating}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow disabled:opacity-50"
        >
          {isAiGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
          {isAiGenerating ? 'Generating...' : 'AI Generate'}
        </button>
      </div>

      {questions.map((q, i) => (
        <div key={q.id} className="bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 rounded-xl p-4">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Q{i + 1}: {q.questionText}</h4>
          <ul className="space-y-2">
            {q.options?.map(opt => (
              <li key={opt.id} className={`text-xs px-3 py-2 rounded-lg border ${opt.isCorrect ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-white/60 dark:bg-black/20 border-slate-900/5 dark:border-white/5 text-slate-700 dark:text-slate-300'}`}>
                {opt.optionText}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <form onSubmit={handleAddQuestion} className="bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl p-4 space-y-4">
        <h4 className="text-sm font-semibold text-indigo-300">Add New Question</h4>
        <input 
          type="text" 
          placeholder="Question Text"
          value={newQuestionText}
          onChange={(e) => setNewQuestionText(e.target.value)}
          className="w-full bg-white/80 dark:bg-black/40 border border-slate-900/10 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50"
          required
        />
        
        <div className="space-y-2">
          {newOptions.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <input 
                type="radio" 
                name="correctOption" 
                checked={opt.isCorrect} 
                onChange={() => {
                  const updated = newOptions.map((o, i) => ({ ...o, isCorrect: i === idx }));
                  setNewOptions(updated);
                }}
                className="text-indigo-500"
              />
              <input 
                type="text"
                placeholder={`Option ${idx + 1}`}
                value={opt.text}
                onChange={(e) => {
                  const updated = [...newOptions];
                  updated[idx].text = e.target.value;
                  setNewOptions(updated);
                }}
                className="flex-1 bg-white/80 dark:bg-black/40 border border-slate-900/10 dark:border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50"
                required
              />
            </div>
          ))}
          <button 
            type="button" 
            onClick={() => setNewOptions([...newOptions, { text: '', isCorrect: false }])}
            className="text-xs text-indigo-400 hover:text-indigo-300 mt-2"
          >
            + Add another option
          </button>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-900/10 dark:border-white/10">
          <button 
            type="submit"
            disabled={isSaving}
            className="bg-indigo-500 hover:bg-indigo-600 text-slate-900 dark:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isSaving ? 'Adding...' : 'Add Question'}
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="mt-4 pl-8 pr-4 pb-6 animate-in slide-in-from-top-4 fade-in duration-300">
      <div className="bg-slate-100 dark:bg-slate-900/50 border border-indigo-500/20 rounded-xl p-5 shadow-inner">
        <div className="flex items-center gap-2 mb-4">
          {lecture.type === 'VIDEO' && <Video className="w-5 h-5 text-indigo-400" />}
          {lecture.type === 'ARTICLE' && <AlignLeft className="w-5 h-5 text-indigo-400" />}
          {lecture.type === 'QUIZ' && <HelpCircle className="w-5 h-5 text-indigo-400" />}
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">Configure {lecture.type}</h3>
        </div>

        {lecture.type === 'VIDEO' && renderVideoMode()}
        {lecture.type === 'ARTICLE' && renderArticleMode()}
        {lecture.type === 'QUIZ' && renderQuizMode()}

        <AttachmentManager 
          attachments={lecture.attachments} 
          onAdd={handleAddAttachment} 
          onDelete={handleDeleteAttachment} 
        />
      </div>
    </div>
  );
};

export default LectureEditor;
