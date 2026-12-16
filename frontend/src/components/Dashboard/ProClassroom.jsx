import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useAuth } from '../../context/AuthContext';
import CertificateView from '../CertificateView';
import { CodeBlock } from '../AITutor/CodeBlock';
import { LanguageSwitcher, getLangConfig } from '../AITutor/LanguageSwitcher';
import '../AITutor/CodePreview.css';
import './ProClassroom.css';

// ─── Markdown renderer with interactive CodeBlock (Run button + syntax highlighting) ────
const MarkdownComponents = {
  code(props) {
    return <CodeBlock {...props} />;
  }
};

// ─── Progress Ring ────────────────────────────────────────────────────────
function ProgressRing({ pct, done, total }) {
  const r = 26;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="pc-progress-ring-wrap">
      <svg className="pc-ring-svg" width="68" height="68" viewBox="0 0 68 68">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        <circle className="pc-ring-bg" cx="34" cy="34" r={r} />
        <circle
          className="pc-ring-fill"
          cx="34" cy="34" r={r}
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="pc-ring-info">
        <div className="pc-ring-pct">{pct}%</div>
        <div className="pc-ring-label">Complete</div>
        <div className="pc-ring-sub">{done}/{total} lessons</div>
      </div>
    </div>
  );
}

// ─── Main ProClassroom Component ──────────────────────────────────────────
export function ProClassroom({ courseId, generatedCourseData, onBack, onExtendCourse, onGenerateTheory }) {
  const { user, token, refreshProfile } = useAuth();
  const [modIdx, setModIdx] = useState(0);
  const [lesIdx, setLesIdx] = useState(0);
  const [tab, setTab] = useState('theory');

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [seenCards, setSeenCards] = useState(new Set());

  // Quiz state
  const [quizPage, setQuizPage] = useState(0); // which question (0..3)
  const [answers, setAnswers] = useState({}); // { [qIdx]: selectedOpt }
  const [submitted, setSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const PASS_THRESHOLD = 0.75; // 75%

  // Completion & UI state
  const [completedKeys, setCompletedKeys] = useState(new Set());
  const [showSummary, setShowSummary] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [examTimeLeft, setExamTimeLeft] = useState(600); // 10 minutes
  const [notes, setNotes] = useState({});
  const [notesSavedAt, setNotesSavedAt] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isExtending, setIsExtending] = useState(false);
  const [isGeneratingTheory, setIsGeneratingTheory] = useState(false);
  
  // Explain feature state
  const [selectedTextInfo, setSelectedTextInfo] = useState(null);
  const [explainModalOpen, setExplainModalOpen] = useState(false);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explanationResult, setExplanationResult] = useState('');

  // Pro Features State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  // ── Multi-Language Support ───────────────────────────────────────────────
  const [currentLang, setCurrentLang] = useState(() => {
    try { return localStorage.getItem('ghd_preferred_lang') || 'en'; } catch { return 'en'; }
  });
  const [translatedContent, setTranslatedContent] = useState(null);
  const [voiceWarning, setVoiceWarning] = useState(null);

  useEffect(() => {
    try { localStorage.setItem('ghd_preferred_lang', currentLang); } catch {}
  }, [currentLang]);

  const pcShellRef = useRef(null);

  // ── Reset language when lesson changes ─────────────────────────────────
  // (already reset in the lessonKey useEffect below, we just clear translated)
  
  // AI Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { role: 'ai', text: "Hi! I'm your AI Tutor. What would you like to know about this lesson?" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  // AI Content Generation State
  const [localOverrides, setLocalOverrides] = useState({});
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const notesSaveTimer = useRef(null);

  const data = generatedCourseData;

  // ── Guard ──────────────────────────────────────────────────────────────
  if (!data || !data.modules || data.modules.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-muted)' }}>
        <Icons.Loader size={24} className="pc-spin" style={{ marginRight: '0.75rem' }} />
        Loading course…
      </div>
    );
  }

  const currentMod = data.modules[modIdx];
  const currentLes = currentMod?.lessons[lesIdx];
  const lessonKey  = `${modIdx}_${lesIdx}`;
  const DynIcon    = Icons[currentLes?.iconName] || Icons.BookOpen;

  const totalLessons = data.modules.reduce((a, m) => a + m.lessons.length, 0);
  const pct = totalLessons === 0 ? 0 : Math.round((completedKeys.size / totalLessons) * 100);

  const localQuiz = localOverrides[lessonKey]?.quiz;
  const localFlash = localOverrides[lessonKey]?.flashcards;
  const flashcards = localFlash ? localFlash : (currentLes?.flashcards || []);
  const quizList   = localQuiz ? localQuiz : (Array.isArray(currentLes?.quiz) ? currentLes.quiz : []);
  const allFlashSeen = flashcards.length > 0 && seenCards.size >= flashcards.length;
  const quizPassed   = submitted && quizScore / (quizList.length || 1) >= PASS_THRESHOLD;

  const isExamModule = currentMod?.moduleTitle?.toLowerCase().includes('exam');
  const isCertModule = currentMod?.moduleTitle?.toLowerCase().includes('certificat');

  // ── Load notes from localStorage ──────────────────────────────────────
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`ghd_notes_${courseId}`) || '{}');
      setNotes(saved);
    } catch {}
  }, [courseId]);

  useEffect(() => {
    if (data && data.modules) {
      const initialCompleted = new Set();
      data.modules.forEach((mod, mIdx) => {
        mod.lessons.forEach((les, lIdx) => {
          if (les.completed) {
            initialCompleted.add(`${mIdx}_${lIdx}`);
          }
        });
      });
      setCompletedKeys(initialCompleted);
    }
  }, [data]);

  const toggleStepInDb = async (stepId, isCompleted) => {
    if (!stepId || !token) return;
    try {
      await fetch('/api/ai/steps/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ stepId, isCompleted })
      });
    } catch (err) {
      console.error('Failed to toggle step completion in DB', err);
    }
  };

  // ── Reset per-lesson state when lesson changes ─────────────────────────
  useEffect(() => {
    setTab('theory');
    setCardIdx(0);
    setFlipped(false);
    setSeenCards(new Set());
    setQuizPage(0);
    setAnswers({});
    setSubmitted(false);
    setQuizScore(0);
    setExamTimeLeft(600);
    setCopiedCode(false);
    setIsSidebarOpen(false);
    // Reset language and translation when lesson changes
    setCurrentLang('en');
    setTranslatedContent(null);
    setVoiceWarning(null);
  }, [lessonKey]);

  // ── Exam Timer Logic ──────────────────────────────────────────────────
  useEffect(() => {
    let timer;
    if (isExamModule && !submitted && examTimeLeft > 0) {
      timer = setInterval(() => {
        setExamTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            // Auto submit quiz when time is up
            let score = 0;
            quizList.forEach((q, idx) => {
              if (answers[idx] === q.correctAnswerIndex) score++;
            });
            setQuizScore(score);
            setSubmitted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isExamModule, submitted, examTimeLeft, quizList, answers]);


  const handlePrevLesson = useCallback(() => {
    if (lesIdx > 0) {
      setLesIdx(l => l - 1);
    } else if (modIdx > 0) {
      const prevMod = data.modules[modIdx - 1];
      setModIdx(m => m - 1);
      setLesIdx(prevMod.lessons.length - 1);
    }
  }, [lesIdx, modIdx, data]);

  const handleNextLesson = useCallback(() => {
    // Mark as complete
    if (currentLes?.id) {
      toggleStepInDb(currentLes.id, true);
    }
    setCompletedKeys(prev => { const s = new Set(prev); s.add(lessonKey); return s; });

    const isLastLesson = lesIdx >= currentMod.lessons.length - 1;
    const isLastModule = modIdx >= data.modules.length - 1;

    if (!isLastLesson) {
      setLesIdx(l => l + 1);
    } else if (!isLastModule) {
      setModIdx(m => m + 1);
      setLesIdx(0);
    } else {
      // Course complete!
      setShowCertificate(true);
    }
  }, [currentLes, lessonKey, lesIdx, currentMod, modIdx, data]);

  const isPrevAvail = modIdx > 0 || lesIdx > 0;
  const isQuizRequired = quizList.length > 0;
  const canProceed = completedKeys.has(lessonKey) || !isQuizRequired || quizPassed;

  const isLessonUnlocked = (mIndex, lIndex) => {
    if (mIndex === 0 && lIndex === 0) return true;

    const flatLessons = [];
    data.modules.forEach((mod, m) => {
      mod.lessons.forEach((les, l) => {
        flatLessons.push({ mIdx: m, lIdx: l, lesson: les });
      });
    });

    const targetIdx = flatLessons.findIndex(item => item.mIdx === mIndex && item.lIdx === lIndex);
    if (targetIdx === -1) return false;

    for (let i = 0; i < targetIdx; i++) {
      const prev = flatLessons[i];
      const prevKey = `${prev.mIdx}_${prev.lIdx}`;
      if (!completedKeys.has(prevKey)) {
        return false;
      }
      if (prev.mIdx === modIdx && prev.lIdx === lesIdx) {
        if (isQuizRequired && !quizPassed) {
          return false;
        }
      }
    }
    return true;
  };

  // ── Keyboard shortcuts ────────────────────────────────────────────────
  const handleKey = useCallback((e) => {
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    switch (e.key.toLowerCase()) {
      case 's': setShowSummary(v => !v); break;
      case 'f': setTab('flashcards'); break;
      case 'q': setTab('quiz'); break;
      case 'n': if (canProceed) handleNextLesson(); else setTab('quiz'); break;
      case 'p': handlePrevLesson(); break;
      case 'arrowleft':
        if (tab === 'flashcards') { setFlipped(false); setCardIdx(i => Math.max(0, i - 1)); }
        break;
      case 'arrowright':
        if (tab === 'flashcards') {
          setFlipped(false);
          setSeenCards(prev => { const s = new Set(prev); s.add(cardIdx); return s; });
          setCardIdx(i => Math.min(flashcards.length - 1, i + 1));
        }
        break;
      default: break;
    }
  }, [tab, cardIdx, flashcards.length, canProceed, handleNextLesson, handlePrevLesson]);

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  // ── Notes save (debounced) ─────────────────────────────────────────────
  const handleNoteChange = (val) => {
    const updated = { ...notes, [lessonKey]: val };
    setNotes(updated);
    setNotesSavedAt(null);
    if (notesSaveTimer.current) clearTimeout(notesSaveTimer.current);
    notesSaveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(`ghd_notes_${courseId}`, JSON.stringify(updated));
        setNotesSavedAt(new Date().toLocaleTimeString());
      } catch {}
    }, 800);
  };

  // ── Code copy ─────────────────────────────────────────────────────────
  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentLes?.codeBoilerplate || '');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2200);
  };

  // ── Quiz submit ────────────────────────────────────────────────────────
  const handleQuizSubmit = async () => {
    const score = quizList.reduce((acc, q, i) => acc + (answers[i] === q.correctAnswerIndex ? 1 : 0), 0);
    setQuizScore(score);
    setSubmitted(true);
    
    const percentage = score / quizList.length;
    if (percentage >= PASS_THRESHOLD) {
      try {
        const res = await fetch('/api/users/xp', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ amount: 100 })
        });
        if (res.ok && refreshProfile) {
          await refreshProfile();
        }
      } catch (err) {
        console.error('Failed to award XP', err);
      }
    }
  };

  // ── Extend course ──────────────────────────────────────────────────────
  const handleExtend = async () => {
    setIsExtending(true);
    try { await onExtendCourse(courseId); } finally { setIsExtending(false); }
  };

  // ── Text Selection & Explain More ───────────────────────────────────────
  const handleTextSelection = (e) => {
    setTimeout(() => {
      const selection = window.getSelection();
      if (!selection) return;
      const text = selection.toString().trim();
      
      if (text.length > 5) {
        // Get bounding rect for positioning the tooltip
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setSelectedTextInfo({
          text,
          x: rect.left + rect.width / 2,
          y: Math.max(rect.top - 10, 10) // Fixed position, just above the text
        });
      } else {
        setSelectedTextInfo(null);
      }
    }, 10);
  };

  const handleExplainMore = async () => {
    if (!selectedTextInfo || !selectedTextInfo.text) return;
    const textToExplain = selectedTextInfo.text;
    setSelectedTextInfo(null); // hide tooltip
    setExplainModalOpen(true);
    setExplainLoading(true);
    setExplanationResult('');
    
    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          question: `Explain this specific concept in more detail: "${textToExplain}"`,
          context: `Lesson: ${currentLes?.lessonTitle}. Module: ${currentMod?.moduleTitle}. Course: ${data.topic}`
        })
      });
      const json = await res.json();
      if (res.ok && json.data?.answer) {
        setExplanationResult(json.data.answer);
      } else {
        setExplanationResult('Failed to generate explanation. Please try again later.');
      }
    } catch (err) {
      console.error('Explain error:', err);
      setExplanationResult('A network error occurred while generating the explanation.');
    } finally {
      setExplainLoading(false);
    }
  };

  const handleSaveExplanationToNotes = () => {
    if (!explanationResult) return;
    const currentNotes = notes[lessonKey] || '';
    const textContext = selectedTextInfo?.text ? `\nContext: "${selectedTextInfo.text}"` : '';
    const newNotes = currentNotes + (currentNotes ? '\n\n' : '') + `### AI Explanation${textContext}\n${explanationResult}`;
    handleNoteChange(newNotes);
    setExplainModalOpen(false);
    setTab('notes');
  };

  // ── Text To Speech (Enhanced: language-aware, full controls) ────────────
  // Refs for Cloud TTS Fallback
  const audioQueueRef = useRef([]);
  const currentAudioRef = useRef(null);
  const isCloudTTSRef = useRef(false);

  const stopCloudTTS = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.src = '';
      currentAudioRef.current = null;
    }
    audioQueueRef.current = [];
    isCloudTTSRef.current = false;
  }, []);

  const playNextCloudTTSChunk = useCallback(() => {
    if (audioQueueRef.current.length === 0) {
      setIsSpeaking(false);
      setIsPaused(false);
      isCloudTTSRef.current = false;
      return;
    }
    const url = audioQueueRef.current.shift();
    const audio = new Audio(url);
    currentAudioRef.current = audio;
    audio.onended = () => playNextCloudTTSChunk();
    audio.onerror = () => playNextCloudTTSChunk(); // Skip chunk on error
    audio.play().catch(e => {
      console.error("Audio playback failed", e);
      playNextCloudTTSChunk();
    });
  }, []);

  const handleStartReading = useCallback(() => {
    if (!('speechSynthesis' in window) && typeof Audio === 'undefined') return;

    window.speechSynthesis?.cancel();
    stopCloudTTS();
    setVoiceWarning('');
    
    // Read translated content if available, else original
    const rawText = translatedContent ?? currentLes?.theory ?? '';
    const cleanText = rawText
      .replace(/```[\s\S]*?```/g, ' [code block] ')   // replace code blocks
      .replace(/`[^`]+`/g, match => match.replace(/`/g, '')) // inline code
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')         // strip link syntax
      .replace(/[#*_\[\]]/g, '')                         // strip markdown symbols
      .replace(/(\r\n|\n|\r)/gm, ' ')                   // newlines → spaces
      .replace(/\s{2,}/g, ' ')                           // collapse whitespace
      .trim();

    if (!cleanText) return;

    // Determine target BCP-47 voice code
    const langCfg = getLangConfig(currentLang);
    const targetBcp47 = langCfg.speechLang; // e.g. 'yo-NG', 'fr-FR', 'en-US'

    // Check available native voices
    const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    const exactVoice = voices.find(v => v.lang === targetBcp47);
    const partialVoice = voices.find(v => v.lang.startsWith(langCfg.code));

    if (exactVoice || partialVoice) {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.voice = exactVoice || partialVoice;
      utterance.lang = utterance.voice.lang;
      if (currentLang !== 'en' && !exactVoice) {
        setVoiceWarning(`Using closest available native voice for ${langCfg.name}`);
      }
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.onend  = () => { setIsSpeaking(false); setIsPaused(false); };
      utterance.onerror = () => { setIsSpeaking(false); setIsPaused(false); };

      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
      setIsPaused(false);
    } else {
      // ─── PROFESSIONAL FALLBACK: CLOUD TTS ────────────────────────────────
      // If browser doesn't support the African language natively, stream it from Google TTS
      setVoiceWarning(`Using premium Cloud Voice for ${langCfg.name}`);
      isCloudTTSRef.current = true;
      
      const MAX_TTS_CHARS = 200; // Google TTS limit per request
      const sentences = cleanText.split(/(?<=[.!?])\s+/);
      const chunks = [];
      let currentChunk = '';
      
      for (const sentence of sentences) {
        if ((currentChunk + ' ' + sentence).length > MAX_TTS_CHARS) {
          if (currentChunk) chunks.push(currentChunk.trim());
          currentChunk = sentence;
        } else {
          currentChunk += (currentChunk ? ' ' : '') + sentence;
        }
      }
      if (currentChunk) chunks.push(currentChunk.trim());
      
      // Hard split any sentence that alone is > 200 chars
      const finalChunks = [];
      for (const chunk of chunks) {
        if (chunk.length <= MAX_TTS_CHARS) {
          finalChunks.push(chunk);
        } else {
          let temp = chunk;
          while (temp.length > MAX_TTS_CHARS) {
            finalChunks.push(temp.substring(0, MAX_TTS_CHARS));
            temp = temp.substring(MAX_TTS_CHARS);
          }
          if (temp) finalChunks.push(temp);
        }
      }
      
      const targetLangCode = langCfg.targetLang || langCfg.code;
      audioQueueRef.current = finalChunks.map(chunk => 
        `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(chunk)}&tl=${targetLangCode}`
      );
      
      setIsSpeaking(true);
      setIsPaused(false);
      playNextCloudTTSChunk();
    }
  }, [currentLang, currentLes, translatedContent, playNextCloudTTSChunk, stopCloudTTS]);

  const handleReadAloud = useCallback(() => {
    if (isCloudTTSRef.current) {
      if (isSpeaking && !isPaused) {
        currentAudioRef.current?.pause();
        setIsPaused(true);
      } else if (isSpeaking && isPaused) {
        currentAudioRef.current?.play();
        setIsPaused(false);
      } else {
        handleStartReading();
      }
      return;
    }

    if (!('speechSynthesis' in window)) return;
    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      handleStartReading();
    }
  }, [isSpeaking, isPaused, handleStartReading]);

  const handleStopReading = useCallback(() => {
    if (isCloudTTSRef.current) {
      stopCloudTTS();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
    setVoiceWarning('');
  }, [stopCloudTTS]);

  useEffect(() => {
    handleStopReading();
    return () => handleStopReading();
  }, [lessonKey]);

  // ── Handle language change from LanguageSwitcher ────────────────────────
  const handleLanguageChange = useCallback((langCode, content) => {
    handleStopReading(); // stop speech when switching language
    setCurrentLang(langCode);
    setTranslatedContent(langCode === 'en' ? null : content);
    setVoiceWarning(null);
  }, [handleStopReading]);

  // ── AI Chatbot ─────────────────────────────────────────────────────────
  const toggleChat = () => setIsChatOpen(prev => !prev);

  const handleDictate = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setChatInput(prev => (prev + ' ' + transcript).trim());
    };
    recognition.onerror = (e) => {
      if (e.error !== 'no-speech' && e.error !== 'aborted') {
        console.error("Speech recognition error:", e.error);
      }
    };
    recognition.onend = () => setIsListening(false);
    
    recognition.start();
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/ai/tutor-chat', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: userMessage,
          history: chatHistory,
          context: `Lesson: ${currentLes?.lessonTitle}. Module: ${currentMod?.moduleTitle}. Course: ${data.topic}`
        })
      });
      const json = await res.json();
      if (res.ok && json.data?.answer) {
        setChatHistory(prev => [...prev, { role: 'ai', text: json.data.answer }]);
      } else {
        setChatHistory(prev => [...prev, { role: 'ai', text: 'Sorry, I encountered an error. Please try again.' }]);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setChatHistory(prev => [...prev, { role: 'ai', text: 'Network error. Please try again later.' }]);
    } finally {
      setIsChatLoading(false);
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleRegenerateQuiz = async () => {
    setIsGeneratingQuiz(true);
    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          lessonTitle: currentLes?.lessonTitle,
          theory: currentLes?.theory
        })
      });
      const json = await res.json();
      if (res.ok && json.data?.quiz) {
        setLocalOverrides(prev => ({
          ...prev,
          [lessonKey]: { ...prev[lessonKey], quiz: json.data.quiz }
        }));
        setAnswers({});
        setSubmitted(false);
        setQuizPage(0);
        setQuizScore(0);
      } else {
        alert('Failed to generate quiz: ' + (json.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Quiz gen error:', err);
      alert('Network error while generating quiz.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleRegenerateFlashcards = async () => {
    setIsGeneratingFlashcards(true);
    try {
      const res = await fetch('/api/ai/generate-flashcards', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          lessonTitle: currentLes?.lessonTitle,
          theory: currentLes?.theory
        })
      });
      const json = await res.json();
      if (res.ok && json.data?.flashcards) {
        setLocalOverrides(prev => ({
          ...prev,
          [lessonKey]: { ...prev[lessonKey], flashcards: json.data.flashcards }
        }));
        setCardIdx(0);
        setFlipped(false);
        setSeenCards(new Set());
      } else {
        alert('Failed to generate flashcards: ' + (json.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Flashcard gen error:', err);
      alert('Network error while generating flashcards.');
    } finally {
      setIsGeneratingFlashcards(false);
    }
  };

  // ── Fullscreen ─────────────────────────────────────────────────────────
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      pcShellRef.current?.requestFullscreen().catch(err => {
        alert(`Error enabling fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // ── YouTube search URL ─────────────────────────────────────────────────
  const ytUrl = (term) => `https://www.youtube.com/results?search_query=${encodeURIComponent(term)}`;

  // ─── RENDER ──────────────────────────────────────────────────────────
  return (
    <div className={`pc-shell ${isFullscreen ? 'fullscreen' : ''}`} ref={pcShellRef}>
      {/* ── Floating Language Switcher (fixed right panel) ─────────────── */}
      {tab === 'theory' && currentLes?.theory && (
        <LanguageSwitcher
          originalContent={currentLes.theory}
          courseId={courseId || 'local'}
          lessonKey={lessonKey}
          currentLang={currentLang}
          onLanguageChange={handleLanguageChange}
        />
      )}
      {/* ── Top Bar ──────────────────────────────────────────────────── */}
      <header className="pc-topbar">
        <div className="pc-topbar-left">
          <button className="pc-menu-btn" onClick={() => setIsSidebarOpen(true)}>
            <Icons.Menu size={18} />
          </button>
          <button className="pc-back-btn" onClick={onBack}>
            <Icons.ArrowLeft size={15} /> <span className="hide-mobile">Back</span>
          </button>
          <div className="pc-brand-badge hide-mobile">
            <Icons.Cpu size={13} /> AI Tutor
          </div>
          <span className="pc-course-title-bar">{data.courseTitle}</span>
        </div>
        <div className="pc-topbar-right">
          <span className="pc-hotkey-hint hide-tablet">
            <Icons.Keyboard size={13} /> S=Summary · F=Flash · Q=Quiz · N=Next
          </span>
          <button className="pc-topbar-btn" onClick={toggleFullscreen} title="Toggle Fullscreen">
            {isFullscreen ? <Icons.Shrink size={15} /> : <Icons.Expand size={15} />}
          </button>
          <button className="pc-topbar-btn" onClick={() => setShowSummary(true)} title="Key Takeaways (S)">
            <Icons.Lightbulb size={15} /> <span className="hide-mobile">Summary</span>
          </button>
          <button className="pc-topbar-btn" onClick={toggleChat} title="AI Chatbot" style={{ color: '#a78bfa' }}>
            <Icons.MessageCircle size={15} /> <span className="hide-mobile">Ask AI</span>
          </button>
          <button className="pc-topbar-btn hide-mobile" onClick={() => window.print()} title="Export PDF">
            <Icons.Download size={15} /> Export
          </button>
        </div>
      </header>

      {/* ── Body ─────────────────────────────────────────────────────── */}
      <div className="pc-body">
        
        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div 
              className="pc-sidebar-overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* ── Sidebar ────────────────────────────────────────────────── */}
        <aside className={`pc-sidebar ${isSidebarOpen ? 'open' : ''}`}>
          <div className="pc-sidebar-close-wrap">
            <span className="pc-sidebar-title">Course Modules</span>
            <button className="pc-sidebar-close" onClick={() => setIsSidebarOpen(false)}><Icons.X size={20}/></button>
          </div>
          <div className="pc-sidebar-scroll">
            <ProgressRing pct={pct} done={completedKeys.size} total={totalLessons} />

            {data.modules.map((mod, mIdx) => (
              <div key={mod.moduleId || mIdx} className="pc-module-section">
                <div className="pc-module-header">
                  <span className="pc-module-num">M{mIdx + 1}</span>
                  <span className="pc-module-name">{mod.moduleTitle}</span>
                </div>
                <div className="pc-lesson-list">
                  {mod.lessons.map((les, lIdx) => {
                    const key = `${mIdx}_${lIdx}`;
                    const isActive = mIdx === modIdx && lIdx === lesIdx;
                    const isDone   = completedKeys.has(key);
                    const isUnlocked = isLessonUnlocked(mIdx, lIdx);
                    return (
                      <button
                        key={les.lessonId || lIdx}
                        className={`pc-lesson-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''} ${!isUnlocked ? 'locked' : ''}`}
                        onClick={() => { if (isUnlocked) { setModIdx(mIdx); setLesIdx(lIdx); } }}
                        disabled={!isUnlocked}
                      >
                        <span className="pc-lesson-item-icon">
                          {!isUnlocked ? (
                            <Icons.Lock size={13} />
                          ) : isDone ? (
                            <Icons.CheckCircle size={13} />
                          ) : isActive ? (
                            <Icons.CircleDot size={13} />
                          ) : (
                            <Icons.Circle size={13} />
                          )}
                        </span>
                        <span className="pc-lesson-item-label">{les.lessonTitle}</span>
                        {les.readingTimeMinutes && (
                          <span className="pc-lesson-time">{les.readingTimeMinutes}m</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="pc-sidebar-footer">
            <button
              className="pc-extend-btn"
              onClick={handleExtend}
              disabled={isExtending || !courseId || courseId.startsWith('local_')}
            >
              {isExtending
                ? <><Icons.Loader size={15} className="pc-spin" /> Generating…</>
                : <><Icons.Sparkles size={15} /> Add New Module</>
              }
            </button>
          </div>
        </aside>

        {/* ── Main Content ──────────────────────────────────────────── */}
        <main className="pc-main">
          <div className="pc-content-wrap">
            {/* Lesson Header */}
            <div className="pc-lesson-head">
              <div className="pc-lesson-icon-wrap">
                <DynIcon size={28} strokeWidth={1.5} />
              </div>
              <div className="pc-lesson-meta">
                <div className="pc-lesson-module-crumb">{currentMod?.moduleTitle}</div>
                <h1 className="pc-lesson-h1">{currentLes?.lessonTitle}</h1>
                <div className="pc-lesson-badges">
                  {currentLes?.readingTimeMinutes && (
                    <span className="pc-badge pc-badge-time">
                      <Icons.Clock size={11} /> {currentLes.readingTimeMinutes} min read
                    </span>
                  )}
                  {flashcards.length > 0 && (
                    <span className="pc-badge pc-badge-cards">
                      <Icons.Layers size={11} /> {flashcards.length} flashcards
                    </span>
                  )}
                  {quizList.length > 0 && (
                    <span className="pc-badge pc-badge-quiz">
                      <Icons.HelpCircle size={11} /> {quizList.length}-question quiz
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="pc-tabs">
              {[
                { id: 'theory',     icon: <Icons.BookOpen size={14} />,   label: 'Theory' },
                { id: 'flashcards', icon: <Icons.Layers size={14} />,     label: 'Flashcards', count: flashcards.length },
                { id: 'code',       icon: <Icons.Code size={14} />,       label: 'Code Lab' },
                { id: 'challenge',  icon: <Icons.Terminal size={14} />,   label: 'Challenge' },
                { id: 'quiz',       icon: <Icons.CheckSquare size={14} />, label: 'Quiz', count: quizList.length },
                { id: 'resources',  icon: <Icons.Video size={14} />,    label: 'Resources' },
                { id: 'notes',      icon: <Icons.PenLine size={14} />,    label: 'Notes' },
              ].map(t => (
                <button
                  key={t.id}
                  className={`pc-tab ${tab === t.id ? 'active' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.icon} {t.label}
                  {t.id === 'quiz' && quizPassed && <span className="pc-tab-done-dot" />}
                  {t.id === 'flashcards' && allFlashSeen && <span className="pc-tab-done-dot" />}
                </button>
              ))}
            </div>

            {/* Content Panel */}
            <AnimatePresence mode="wait">
              <motion.div
                key={tab + '_' + lessonKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <div className="pc-panel">

                  {/* ── THEORY ─────────────────────────────────────── */}
                  {tab === 'theory' && (
                    <>
                      {/* ── TTS Controls ── */}
                      <div className="pc-theory-controls">
                        {/* Play / Pause / Resume */}
                        <button
                          className={`pc-tts-btn ${isSpeaking && !isPaused ? 'active' : ''}`}
                          onClick={handleReadAloud}
                          title="Read aloud"
                        >
                          {isSpeaking && !isPaused
                            ? <><Icons.Pause size={14} /> Pause</>
                            : isPaused
                            ? <><Icons.Play  size={14} /> Resume</>
                            : <><Icons.Volume2 size={14} /> Read Aloud</>}
                        </button>

                        {/* Stop */}
                        {isSpeaking && (
                          <button className="pc-tts-btn pc-tts-stop" onClick={handleStopReading}>
                            <Icons.Square size={14} /> Stop
                          </button>
                        )}

                        {/* Language indicator badge */}
                        {currentLang !== 'en' && (
                          <span className="pc-tts-lang-badge">
                            <img
                              src={`https://flagcdn.com/w40/${{'yo':'ng','ha':'ng','ig':'ng','sw':'ke','fr':'fr'}[currentLang] || 'us'}.png`}
                              alt={currentLang}
                              style={{ width: 16, height: 11, objectFit: 'cover', borderRadius: 2 }}
                            />
                            {{'yo':'Yoruba','ha':'Hausa','ig':'Igbo','sw':'Swahili','fr':'French'}[currentLang]}
                          </span>
                        )}

                        {/* Voice warning toast */}
                        {voiceWarning && (
                          <span className="pc-tts-warning">
                            <Icons.AlertTriangle size={12} />
                            {voiceWarning}
                            <button
                              className="pc-tts-warning-close"
                              onClick={() => setVoiceWarning(null)}
                            >
                              <Icons.X size={10} />
                            </button>
                          </span>
                        )}
                      </div>

                      <div className="pc-theory-body" onMouseUp={handleTextSelection}>
                        {isCertModule ? (
                          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                            <Icons.Award size={64} style={{ color: '#9333ea', margin: '0 auto 1rem' }} />
                            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Congratulations!</h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>You have completed the requirements for this course.</p>
                            <button
                              onClick={() => setShowCertificate(true)}
                              style={{ padding: '0.75rem 2rem', background: '#9333ea', color: 'white', borderRadius: '8px', fontWeight: 'bold' }}
                            >
                              View & Download Certificate
                            </button>
                          </div>
                        ) : (
                          <>
                            {selectedTextInfo && (
                              <button
                                className="pc-floating-explain-btn"
                                style={{ top: selectedTextInfo.y, left: selectedTextInfo.x }}
                                onPointerDown={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleExplainMore();
                                }}
                              >
                                <Icons.Sparkles size={14} /> Explain
                              </button>
                            )}

                            {/* Render translated content or original */}
                            <ReactMarkdown components={MarkdownComponents}>
                              {translatedContent ?? currentLes?.theory ?? '*No content available for this lesson.*'}
                            </ReactMarkdown>

                            {currentLes?.theory?.includes('Welcome to this lesson!') && (
                              <div className="pc-generate-theory-wrapper" style={{ marginTop: '2rem', textAlign: 'center' }}>
                                <button
                                  className="pc-generate-theory-btn"
                                  onClick={async () => {
                                    setIsGeneratingTheory(true);
                                    try {
                                      await onGenerateTheory(
                                        currentLes?.id || `local-step-${modIdx}-${lesIdx}`,
                                        currentLes?.title || currentLes?.lessonTitle || 'Untitled Lesson',
                                        data?.topic || data?.title || 'Course Topic'
                                      );
                                    } finally {
                                      setIsGeneratingTheory(false);
                                    }
                                  }}
                                  disabled={isGeneratingTheory}
                                  style={{
                                    padding: '1rem 2.25rem',
                                    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: 'bold',
                                    cursor: isGeneratingTheory ? 'not-allowed' : 'pointer',
                                    boxShadow: '0 4px 20px rgba(124, 58, 237, 0.45)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.6rem',
                                    fontSize: '0.95rem',
                                    transition: 'all 0.25s'
                                  }}
                                >
                                  {isGeneratingTheory ? (
                                    <><Icons.Loader size={16} className="pc-spin" /> Generating Deep Dive Write-up...</>
                                  ) : (
                                    <><Icons.Sparkles size={16} /> Generate Deep Dive Study Materials</>
                                  )}
                                </button>
                              </div>
                            )}

                            {currentLes?.keyTakeaways?.length > 0 && (
                              <div className="pc-takeaways" style={{ marginTop: '2.5rem' }}>
                                <div className="pc-takeaways-title">
                                  <Icons.Lightbulb size={14} /> Key Takeaways
                                </div>
                                {currentLes.keyTakeaways.map((item, i) => (
                                  <div key={i} className="pc-takeaway-item">
                                    <Icons.CheckCircle size={14} className="pc-takeaway-check" />
                                    {item}
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                      </div>

                    </>
                  )}

                  {/* ── FLASHCARDS ──────────────────────────────────── */}
                  {tab === 'flashcards' && (
                    <div className="pc-flash-wrap">
                      {flashcards.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                            No flashcards available for this lesson.
                          </p>
                          <button
                            className="pc-quiz-retry-btn"
                            style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#a78bfa', borderColor: 'rgba(139, 92, 246, 0.3)', margin: '0 auto' }}
                            onClick={handleRegenerateFlashcards}
                            disabled={isGeneratingFlashcards}
                          >
                            {isGeneratingFlashcards ? <Icons.Loader size={15} className="pc-spin" /> : <Icons.Sparkles size={15} />}
                            {isGeneratingFlashcards ? 'Generating...' : 'Generate Flashcards with AI'}
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="pc-flash-counter">
                            Card {cardIdx + 1} of {flashcards.length}
                            {allFlashSeen && ' · ✅ All reviewed!'}
                          </div>

                          <div className="pc-flip-scene" onClick={() => setFlipped(f => !f)} title="Click to flip">
                            <div className={`pc-flip-card ${flipped ? 'flipped' : ''}`}>
                              <div className="pc-flip-front">
                                <div className="pc-flash-label">Term</div>
                                <div className="pc-flash-term">{flashcards[cardIdx]?.term}</div>
                                <div className="pc-flash-hint">Click to reveal definition</div>
                              </div>
                              <div className="pc-flip-back">
                                <div className="pc-flash-label">Definition</div>
                                <div className="pc-flash-definition">{flashcards[cardIdx]?.definition}</div>
                              </div>
                            </div>
                          </div>

                          <div className="pc-flash-nav">
                            <button
                              className="pc-flash-nav-btn"
                              disabled={cardIdx === 0}
                              onClick={() => { setFlipped(false); setCardIdx(i => i - 1); }}
                            >
                              <Icons.ChevronLeft size={18} />
                            </button>

                            <div className="pc-flash-dots">
                              {flashcards.map((_, i) => (
                                <button
                                  key={i}
                                  className={`pc-flash-dot ${i === cardIdx ? 'active' : ''} ${seenCards.has(i) ? 'seen' : ''}`}
                                  onClick={() => { setFlipped(false); setCardIdx(i); }}
                                />
                              ))}
                            </div>

                            <button
                              className="pc-flash-nav-btn"
                              disabled={cardIdx === flashcards.length - 1}
                              onClick={() => {
                                setFlipped(false);
                                setSeenCards(prev => { const s = new Set(prev); s.add(cardIdx); return s; });
                                setCardIdx(i => i + 1);
                              }}
                            >
                              <Icons.ChevronRight size={18} />
                            </button>
                          </div>

                          {allFlashSeen && (
                            <div className="pc-flash-all-done pc-anim-in">
                              <div className="pc-flash-all-done-icon"><Icons.Trophy size={28} /></div>
                              <h4>All cards reviewed!</h4>
                              <p>You've seen every flashcard in this lesson. Move to the quiz when ready.</p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* ── CODE LAB ────────────────────────────────────── */}
                  {tab === 'code' && (
                    <div className="pc-code-wrap">
                      <div className="pc-code-toolbar">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span className="pc-code-dot pc-code-dot-r" />
                          <span className="pc-code-dot pc-code-dot-y" />
                          <span className="pc-code-dot pc-code-dot-g" />
                          <span className="pc-code-filename">
                            <Icons.File size={13} /> {currentLes?.codeFile || 'index.js'}
                          </span>
                        </div>
                        <button className={`pc-copy-btn ${copiedCode ? 'copied' : ''}`} onClick={handleCopyCode}>
                          {copiedCode ? <><Icons.Check size={13} /> Copied!</> : <><Icons.Copy size={13} /> Copy</>}
                        </button>
                      </div>
                      <SyntaxHighlighter
                        language="javascript"
                        style={vscDarkPlus}
                        customStyle={{ margin: 0, padding: '1.5rem', background: '#0d0d1a', borderRadius: '0 0 18px 18px', fontSize: '0.875rem' }}
                        showLineNumbers
                        lineNumberStyle={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.78rem' }}
                      >
                        {currentLes?.codeBoilerplate || '// No code sample available'}
                      </SyntaxHighlighter>
                    </div>
                  )}

                  {/* ── CHALLENGE ───────────────────────────────────── */}
                  {tab === 'challenge' && (
                    <div className="pc-challenge-wrap">
                      <div className="pc-theory-body">
                        <ReactMarkdown components={MarkdownComponents}>
                          {currentLes?.practicalChallenge || '*No challenge defined for this lesson.*'}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}

                  {/* ── QUIZ ────────────────────────────────────────── */}
                  {tab === 'quiz' && (
                    <div className="pc-quiz-wrap">
                      {quizList.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>
                          No quiz available for this lesson.
                        </p>
                      ) : submitted ? (
                        /* Results Screen */
                        <div className="pc-quiz-results pc-anim-in">
                          <div className={`pc-quiz-score-ring ${quizPassed ? 'pass' : 'fail'}`}>
                            {quizScore}/{quizList.length}
                          </div>
                          <div className="pc-quiz-result-msg">
                            {quizPassed ? '🎉 Great work!' : '📚 Keep practising!'}
                          </div>
                          <div className="pc-quiz-result-sub">
                            {quizPassed
                              ? `You scored ${Math.round(quizScore / quizList.length * 100)}% — lesson unlocked!`
                              : `You need ${Math.ceil(quizList.length * PASS_THRESHOLD)}/  ${quizList.length} to pass. Review and retry.`
                            }
                          </div>

                          {/* Answer review */}
                          {quizList.map((q, qi) => (
                            <div key={qi} style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
                              <div className="pc-quiz-question-num">Question {qi + 1}</div>
                              <div className="pc-quiz-q">{q.question}</div>
                              {q.options.map((opt, oi) => (
                                <div
                                  key={oi}
                                  className={`pc-quiz-opt ${
                                    oi === q.correctAnswerIndex ? 'correct' :
                                    oi === answers[qi] && oi !== q.correctAnswerIndex ? 'wrong' : ''
                                  }`}
                                  style={{ marginBottom: '0.5rem' }}
                                >
                                  <span className="pc-quiz-letter">{String.fromCharCode(65 + oi)}</span>
                                  {opt}
                                </div>
                              ))}
                              <div className="pc-quiz-explain">
                                💡 {q.explanation}
                              </div>
                            </div>
                          ))}

                          {!quizPassed ? (
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
                              <button
                                className="pc-quiz-retry-btn"
                                onClick={() => { setAnswers({}); setSubmitted(false); setQuizPage(0); setQuizScore(0); }}
                              >
                                <Icons.RotateCcw size={15} /> Retry Quiz
                              </button>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
                              <button
                                className="pc-quiz-retry-btn"
                                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white', borderColor: 'transparent' }}
                                onClick={handleNextLesson}
                              >
                                {lesIdx >= currentMod.lessons.length - 1 ? 'Next Module' : 'Next Lesson'} <Icons.ArrowRight size={15} />
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Question Screen */
                        <>
                          <div className="pc-quiz-header">
                            <div className="pc-quiz-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                              <span>{isExamModule ? 'Final Exam' : 'Lesson Quiz'} — {quizList.length} Questions</span>
                              {isExamModule && (
                                <div style={{ background: examTimeLeft < 60 ? '#ef4444' : '#374151', padding: '0.25rem 0.75rem', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                  <Icons.Timer size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
                                  {Math.floor(examTimeLeft / 60)}:{String(examTimeLeft % 60).padStart(2, '0')}
                                </div>
                              )}
                            </div>
                            <div className="pc-quiz-progress-pills">
                              {quizList.map((_, i) => (
                                <div
                                  key={i}
                                  className={`pc-quiz-pill ${answers[i] !== undefined ? 'answered' : ''}`}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="pc-quiz-question-num">
                            Question {quizPage + 1} of {quizList.length}
                          </div>
                          <div className="pc-quiz-q">{quizList[quizPage]?.question}</div>

                          <div className="pc-quiz-options">
                            {quizList[quizPage]?.options.map((opt, oi) => (
                              <button
                                key={oi}
                                className={`pc-quiz-opt ${answers[quizPage] === oi ? 'selected' : ''}`}
                                onClick={() => setAnswers(prev => ({ ...prev, [quizPage]: oi }))}
                              >
                                <span className="pc-quiz-letter">{String.fromCharCode(65 + oi)}</span>
                                {opt}
                              </button>
                            ))}
                          </div>

                          <div className="pc-quiz-actions">
                            {quizPage > 0 && (
                              <button className="pc-quiz-nav-btn" onClick={() => setQuizPage(p => p - 1)}>
                                <Icons.ChevronLeft size={15} /> Prev
                              </button>
                            )}
                            {quizPage < quizList.length - 1 ? (
                              <button
                                className="pc-quiz-nav-btn"
                                onClick={() => setQuizPage(p => p + 1)}
                                disabled={answers[quizPage] === undefined}
                              >
                                Next <Icons.ChevronRight size={15} />
                              </button>
                            ) : (
                              <button
                                className="pc-quiz-submit-btn"
                                disabled={Object.keys(answers).length < quizList.length}
                                onClick={handleQuizSubmit}
                              >
                                Submit Quiz
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ── RESOURCES ───────────────────────────────────── */}
                  {tab === 'resources' && (
                    <div className="pc-resources-wrap">
                      {currentLes?.youtubeSearchTerms?.length > 0 && (
                        <div>
                          <div className="pc-resources-section-title">
                            <Icons.Video size={14} /> Video Tutorials
                          </div>
                          <div className="pc-yt-grid">
                            {currentLes.youtubeSearchTerms.map((term, i) => (
                              <a
                                key={i}
                                href={ytUrl(term)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="pc-yt-card"
                              >
                                <div className="pc-yt-thumb">
                                  <Icons.Play size={18} className="pc-yt-play" />
                                </div>
                                <div>
                                  <div className="pc-yt-label">{term}</div>
                                  <div className="pc-yt-sub">YouTube Search → opens in new tab</div>
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {currentLes?.furtherReading?.length > 0 && (
                        <div>
                          <div className="pc-resources-section-title">
                            <Icons.BookMarked size={14} /> Further Reading
                          </div>
                          <div className="pc-reading-list">
                            {currentLes.furtherReading.map((item, i) => (
                              <a
                                key={i}
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="pc-reading-link"
                              >
                                <Icons.ExternalLink size={14} style={{ flexShrink: 0 }} />
                                {item.title}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {(!currentLes?.youtubeSearchTerms?.length && !currentLes?.furtherReading?.length) && (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>
                          No resources available for this lesson.
                        </p>
                      )}
                    </div>
                  )}

                  {/* ── NOTES ───────────────────────────────────────── */}
                  {tab === 'notes' && (
                    <div className="pc-notes-wrap">
                      <div className="pc-notes-header">
                        <div className="pc-notes-title"><Icons.PenLine size={15} /> My Notes</div>
                        {notesSavedAt && <div className="pc-notes-saved">✓ Saved at {notesSavedAt}</div>}
                      </div>
                      <textarea
                        className="pc-notes-textarea"
                        placeholder={`Write your notes for "${currentLes?.lessonTitle}" here…\n\nTips:\n• Summarise key ideas in your own words\n• Note questions to research later\n• List action items`}
                        value={notes[lessonKey] || ''}
                        onChange={e => handleNoteChange(e.target.value)}
                      />
                      <div className="pc-notes-hint">
                        <Icons.Info size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.3rem' }} />
                        Notes are saved automatically to your browser. They persist between sessions.
                      </div>
                    </div>
                  )}

                </div>
              </motion.div>
            </AnimatePresence>

            {/* ── Footer Nav ──────────────────────────────────────── */}
            <div className="pc-footer-nav">
              <button
                className="pc-prev-btn"
                onClick={handlePrevLesson}
                disabled={!isPrevAvail}
              >
                <Icons.ArrowLeft size={15} /> Previous
              </button>

              <button
                className={`pc-complete-btn ${completedKeys.has(lessonKey) ? 'done' : ''} ${isQuizRequired && !quizPassed && !completedKeys.has(lessonKey) ? 'locked' : ''}`}
                disabled={isQuizRequired && !quizPassed && !completedKeys.has(lessonKey)}
                onClick={() => {
                  const willBeCompleted = !completedKeys.has(lessonKey);
                  if (currentLes?.id) {
                    toggleStepInDb(currentLes.id, willBeCompleted);
                  }
                  setCompletedKeys(prev => {
                    const s = new Set(prev);
                    willBeCompleted ? s.add(lessonKey) : s.delete(lessonKey);
                    return s;
                  });
                }}
              >
                {completedKeys.has(lessonKey)
                  ? <><Icons.CheckCircle size={15} /> Completed</>
                  : isQuizRequired && !quizPassed
                    ? <><Icons.Lock size={15} /> Pass Quiz to Complete</>
                    : <><Icons.Circle size={15} /> Mark Complete</>
                }
              </button>

              <button
                className={`pc-next-btn ${!canProceed ? 'locked' : ''}`}
                onClick={canProceed ? handleNextLesson : () => setTab('quiz')}
                title={!canProceed ? 'Pass the quiz (75%) to continue' : 'Next lesson'}
              >
                {!canProceed ? (
                  <><Icons.Lock size={15} /> Take Quiz to Continue</>
                ) : (
                  <>Continue <Icons.ArrowRight size={15} /></>
                )}
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* ── Summary Popup ──────────────────────────────────────────── */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            className="pc-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSummary(false)}
          >
            <motion.div
              className="pc-summary-modal"
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="pc-modal-header">
                <div className="pc-modal-title">
                  <Icons.Lightbulb size={18} style={{ color: '#fbbf24' }} />
                  Lesson Summary
                </div>
                <button className="pc-modal-close" onClick={() => setShowSummary(false)}>
                  <Icons.X size={15} />
                </button>
              </div>
              <ul className="pc-summary-list">
                {(currentLes?.keyTakeaways || ['Complete the lesson to see key takeaways.']).map((item, i) => (
                  <li key={i} className="pc-summary-item">
                    <span className="pc-summary-num">{i + 1}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── AI Explanation Modal ───────────────────────────────────────── */}
      <AnimatePresence>
        {explainModalOpen && (
          <motion.div
            className="pc-explain-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExplainModalOpen(false)}
          >
            <motion.div
              className="pc-explain-modal-content"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
            >
              <button className="pc-explain-modal-close" onClick={() => setExplainModalOpen(false)}>
                <Icons.X size={20} />
              </button>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#a78bfa' }}>
                <Icons.Sparkles size={18} /> Deep Dive Explanation
              </h3>
              
              {explainLoading ? (
                <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
                  <Icons.Loader size={32} className="pc-spin" style={{ color: '#a78bfa', marginBottom: '1rem' }} />
                  <p>AI is analyzing the context...</p>
                </div>
              ) : (
                <div style={{ fontSize: '0.95rem', lineHeight: '1.7' }}>
                  <ReactMarkdown components={MarkdownComponents}>
                    {explanationResult}
                  </ReactMarkdown>
                  
                  {explanationResult && (
                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                      <button 
                        onClick={handleSaveExplanationToNotes}
                        style={{
                          background: 'rgba(139, 92, 246, 0.15)',
                          color: '#a78bfa',
                          border: '1px solid rgba(139, 92, 246, 0.3)',
                          padding: '0.6rem 1.2rem',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.85rem',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(139, 92, 246, 0.25)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)'; }}
                      >
                        <Icons.PenLine size={14} />
                        Save to Notes
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Course Complete Certificate ────────────────────────────── */}
      <AnimatePresence>
        {showCertificate && (
          <motion.div
            className="pc-certificate-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="pc-certificate-modal"
              initial={{ scale: 0.8, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              style={{ position: 'relative', background: '#111827', padding: '2rem', borderRadius: '16px', maxWidth: '900px', width: '90%' }}
            >
              <button 
                onClick={() => setShowCertificate(false)}
                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <Icons.X size={24} />
              </button>
              <CertificateView 
                courseTitle={data.courseTitle}
                user={{ name: user?.name || "GHD Student" }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── AI Chatbot Sidebar ───────────────────────────────────────── */}
      <AnimatePresence>
        {isChatOpen && (
          <>
            <motion.div
              className="pc-chatbot-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsChatOpen(false)}
            />
            <motion.div
              className="pc-chatbot-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <div className="pc-chatbot-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Icons.Cpu size={18} style={{ color: '#a78bfa' }} />
                  <span style={{ fontWeight: '600' }}>AI Tutor Chat</span>
                </div>
                <button className="pc-chatbot-close" onClick={() => setIsChatOpen(false)}>
                  <Icons.X size={18} />
                </button>
              </div>

              <div className="pc-chatbot-messages">
                {chatHistory.map((msg, idx) => (
                  <div key={idx} className={`pc-chat-msg-wrap ${msg.role === 'user' ? 'user' : 'ai'}`}>
                    <div className="pc-chat-msg-bubble">
                      {msg.role === 'ai' ? (
                        <ReactMarkdown components={MarkdownComponents}>
                          {msg.text}
                        </ReactMarkdown>
                      ) : (
                        msg.text
                      )}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="pc-chat-msg-wrap ai">
                    <div className="pc-chat-msg-bubble">
                      <Icons.Loader size={16} className="pc-spin" /> Thinking...
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form className="pc-chatbot-input-area" onSubmit={handleChatSubmit}>
                <input 
                  type="text" 
                  className="pc-chat-input"
                  placeholder={isListening ? "Listening..." : "Ask a question about this lesson..."}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isChatLoading}
                />
                <button
                  type="button"
                  className="pc-chat-mic"
                  onClick={handleDictate}
                  disabled={isChatLoading}
                  style={{
                    background: isListening ? '#ef4444' : 'var(--surface-hover)',
                    color: isListening ? '#fff' : 'var(--text-muted)',
                    border: 'none',
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'all 0.2s'
                  }}
                  title="Speak your question"
                >
                  <Icons.Mic size={16} />
                </button>
                <button type="submit" className="pc-chat-submit" disabled={isChatLoading || !chatInput.trim()}>
                  <Icons.Send size={16} />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* Print Only Content */}
      <div className="pc-print-only-theory">
        <h1 style={{ fontSize: '24pt', marginBottom: '10pt', color: '#111827' }}>
          {data.courseTitle || data.topic}
        </h1>
        <h2 style={{ fontSize: '18pt', marginBottom: '20pt', color: '#4b5563', borderBottom: '1px solid #e5e7eb', paddingBottom: '10pt' }}>
          {currentLes?.lessonTitle}
        </h2>
        <div className="pc-print-theory-markdown">
          <ReactMarkdown components={MarkdownComponents}>
            {currentLes?.theory || '*No content available for this lesson.*'}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
