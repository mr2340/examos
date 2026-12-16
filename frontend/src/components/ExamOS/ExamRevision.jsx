import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Edit2, 
  Clock, 
  TrendingUp, 
  ArrowRight, 
  Layers, 
  Plus, 
  Database, 
  Sigma, 
  Cpu, 
  MapPin, 
  Sparkles, 
  BarChart2, 
  BookOpen,
  X,
  Check,
  CheckCircle,
  AlertTriangle,
  RefreshCcw,
  ChevronRight,
  Volume2
} from 'lucide-react';
import { useOutletContext, useLocation } from 'react-router-dom';
import { Download } from 'lucide-react';
import { useAlert } from '../../hooks/useAlert';

const IconMap = {
  Database,
  Sigma,
  Cpu,
  MapPin,
  Sparkles,
  BarChart2,
  BookOpen
};

const getIcon = (iconName, className) => {
  const IconComponent = IconMap[iconName] || BookOpen;
  return <IconComponent className={className} />;
};

const parseSummaryText = (noteText) => {
  if (!noteText) return [];
  const topics = [];
  const sections = noteText.split('## 📚 ');
  sections.forEach((section, idx) => {
    if (idx === 0) return; // Skip title header
    const lines = section.split('\n');
    const topicName = lines[0].trim();
    
    // Parse sub-sections
    const simpleIndex = section.indexOf('### 👶 Simple Explanation');
    const academicIndex = section.indexOf('### 🎓 Academic Breakdown');
    const focusIndex = section.indexOf('### 🎯 Exam Focus & Key Concepts');
    const exampleIndex = section.indexOf('### 💡 Example Scenario');
    const pitfallIndex = section.indexOf('### ⚠️ Common Pitfalls');
    const realWorldIndex = section.indexOf('### 🌍 Real World Context');
    
    const getSubcontent = (startIndex, nextIndices) => {
      if (startIndex === -1) return '';
      let end = section.length;
      nextIndices.forEach(idxVal => {
        if (idxVal !== -1 && idxVal > startIndex && idxVal < end) {
          end = idxVal;
        }
      });
      const content = section.substring(startIndex, end).trim();
      const subLines = content.split('\n');
      subLines.shift(); // Remove the header line
      return subLines.join('\n').trim();
    };
    
    const indices = [simpleIndex, academicIndex, focusIndex, exampleIndex, pitfallIndex, realWorldIndex];
    
    const simple = getSubcontent(simpleIndex, indices.filter(i => i !== simpleIndex));
    const academic = getSubcontent(academicIndex, indices.filter(i => i !== academicIndex));
    const focus = getSubcontent(focusIndex, indices.filter(i => i !== focusIndex));
    const example = getSubcontent(exampleIndex, indices.filter(i => i !== exampleIndex));
    const pitfall = getSubcontent(pitfallIndex, indices.filter(i => i !== pitfallIndex));
    const realWorld = getSubcontent(realWorldIndex, indices.filter(i => i !== realWorldIndex));
    
    topics.push({
      title: topicName,
      simple: simple.replace(/^>\s*/, ''),
      academic,
      focus,
      example: example.replace(/^```\s*/, '').replace(/\s*```$/, ''),
      pitfall: pitfall.replace(/^\*\s*/, ''),
      realWorld
    });
  });
  return topics;
};

const ExamRevision = () => {
  const { workspace, revision, mutations, token } = useOutletContext();
  const { showAlert } = useAlert();
  const location = useLocation();
  const refreshWorkspace = mutations?.refresh;

  const speakText = (text) => {
    if (!text) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Spaced Repetition study session state
  const [isStudyActive, setIsStudyActive] = useState(false);
  const [studySessionCards, setStudySessionCards] = useState([]);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyDeckTitle, setStudyDeckTitle] = useState('');

  // Topic Review Modal state
  const [activeTopicReview, setActiveTopicReview] = useState(null);

  // AI Revision Summary states
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [summaryGenStage, setSummaryGenStage] = useState('');

  const [activeTopicIdx, setActiveTopicIdx] = useState(0);
  const [activeTabType, setActiveTabType] = useState('simple');
  const [loadingAnalogy, setLoadingAnalogy] = useState(false);
  const [analogyMap, setAnalogyMap] = useState({});

  const handleGenerateAnalogy = async (topicTitle, conceptText) => {
    setLoadingAnalogy(true);
    try {
      const res = await fetch(`/api/examos/workspaces/${workspace.id}/ai-summary/analogy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          topicName: topicTitle,
          conceptText
        })
      });
      const data = await res.json();
      if (data.success && data.analogy) {
        setAnalogyMap(prev => ({
          ...prev,
          [topicTitle]: data.analogy
        }));
      }
    } catch(e) {
      console.error("Analogy generation failed:", e);
    } finally {
      setLoadingAnalogy(false);
    }
  };


  const fetchAiSummary = async () => {
    setLoadingSummary(true);
    try {
      const res = await fetch(`/api/examos/workspaces/${workspace.id}/ai-summary`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.summary) {
        setSummaryData(data.summary);
      } else {
        setSummaryData(null);
      }
    } catch(e) {
      console.error("Failed to fetch AI summary", e);
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleOpenSummary = () => {
    setIsSummaryModalOpen(true);
    fetchAiSummary();
  };

  const handleGenerateSummary = async () => {
    setGeneratingSummary(true);
    setSummaryGenStage('Extracting workspace materials & topics...');
    await new Promise(r => setTimeout(r, 1200));
    setSummaryGenStage('Generating deep conceptual summary modules via AI...');
    try {
      const res = await fetch(`/api/examos/workspaces/${workspace.id}/ai-summary/generate`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.summary) {
        setSummaryData(data.summary);
      } else {
        showAlert("Failed to generate summary. Please check your uploaded materials.", "error");
      }
    } catch (e) {
      console.error("Failed generating summary:", e);
    } finally {
      setGeneratingSummary(false);
      setSummaryGenStage('');
    }
  };

  // Material processing & dynamic generation states
  const materials = workspace?.materials || [];
  const hasMaterials = materials.length > 0;
  const isProcessing = materials.some(m => m.processingStatus === 'pending' || m.processingStatus === 'processing');
  const isReadyButNoContent = hasMaterials && !isProcessing && (revision.flashcards || []).length === 0;

  const [triggeringGen, setTriggeringGen] = useState(false);
  const [genStatusText, setGenStatusText] = useState('');

  const triggerPlannerGeneration = async () => {
    setTriggeringGen(true);
    setGenStatusText('Synthesizing study plan, topics, and flashcard decks...');
    try {
      await fetch(`/api/examos/workspaces/${workspace.id}/planner/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (refreshWorkspace) refreshWorkspace();
    } catch(e) {
      console.error("Failed to generate plan:", e);
    } finally {
      setTriggeringGen(false);
    }
  };

  const parsedTopics = summaryData ? parseSummaryText(summaryData.noteText) : [];
  const currentTopic = parsedTopics[activeTopicIdx];



  // If materials are ready but no content has been generated yet, trigger AI generation automatically
  useEffect(() => {
    if (isReadyButNoContent && !triggeringGen) {
      triggerPlannerGeneration();
    }
  }, [isReadyButNoContent]);

  const hasAutoOpenedRef = useRef(false);

  // Handle auto-starting deck or summary from navigation state
  useEffect(() => {
    if (location.state?.autoOpenRevision && !hasAutoOpenedRef.current) {
      const { itemType, title, topicId } = location.state;

      if (itemType === 'flashcard') {
        const decks = revision.decks || [];
        if (decks.length > 0) {
          const matchingDeck = decks.find(d =>
            (topicId && d.topicId === topicId) ||
            (title && d.title.toLowerCase().includes(title.toLowerCase())) ||
            (title && title.toLowerCase().includes(d.title.toLowerCase()))
          ) || decks[0];

          if (matchingDeck) {
            handleStartDeck(matchingDeck);
            hasAutoOpenedRef.current = true;
          }
        }
      } else if (itemType === 'ai_review' || itemType === 'summary' || itemType === 'revision') {
        handleOpenSummary();
        hasAutoOpenedRef.current = true;
      }
    }
  }, [location.state, revision.decks]);

  const hasMarkedDoneRef = useRef(false);

  // Highlight and pre-select matching topic in AI Summary modal
  useEffect(() => {
    if (location.state?.autoOpenRevision && summaryData && parsedTopics.length > 0 && !hasMarkedDoneRef.current) {
      const { itemType, title } = location.state;
      if (itemType === 'ai_review' || itemType === 'summary' || itemType === 'revision') {
        const matchingIdx = parsedTopics.findIndex(t =>
          (title && t.title.toLowerCase().includes(title.toLowerCase())) ||
          (title && title.toLowerCase().includes(t.title.toLowerCase()))
        );
        if (matchingIdx !== -1) {
          setActiveTopicIdx(matchingIdx);
        }
        
        // Auto complete the task immediately when they open and view the summary
        if (location.state.studyPlanItemId) {
          handleMarkReadingDone(location.state.studyPlanItemId);
          hasMarkedDoneRef.current = true;
        }
      }
    }
  }, [location.state, summaryData, parsedTopics.length]);

  const handleStartDeck = (deck) => {
    const cards = (revision.flashcards || []).filter(c => c.deckId === deck.id);
    if (cards.length === 0) {
      return showAlert("No flashcards found in this deck!", "error");
    }
    setStudySessionCards(cards);
    setCurrentCardIdx(0);
    setIsFlipped(false);
    setStudyDeckTitle(deck.title);
    setIsStudyActive(true);
  };

  const handleStartAll = () => {
    const cards = revision.flashcards || [];
    if (cards.length === 0) {
      if (isProcessing) {
        return showAlert("AI is currently processing your uploaded study materials. Please wait a few moments!", "error");
      }
      if (hasMaterials) {
        triggerPlannerGeneration();
        return;
      }
      return showAlert("No study materials uploaded yet! Please upload textbook PDFs or notes first.", "error");
    }
    setStudySessionCards(cards);
    setCurrentCardIdx(0);
    setIsFlipped(false);
    setStudyDeckTitle('All Study Decks');
    setIsStudyActive(true);
  };

  const handleRateCard = async (rating) => {
    const card = studySessionCards[currentCardIdx];
    if (!card) return;

    try {
      await fetch(`/api/examos/workspaces/${workspace.id}/flashcards/${card.id}/review`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          difficulty: rating,
          isCorrect: rating !== 'hard'
        })
      });
      if (refreshWorkspace) refreshWorkspace();
    } catch (e) {
      console.error("Failed to submit flashcard review", e);
    }

    if (currentCardIdx < studySessionCards.length - 1) {
      setIsFlipped(false);
      setCurrentCardIdx(currentCardIdx + 1);
    } else {
      // Finished all cards in the session
      setCurrentCardIdx(studySessionCards.length);
      if (location.state?.studyPlanItemId) {
        handleMarkReadingDone(location.state.studyPlanItemId);
      }
    }
  };

  const handleCompleteTopicReview = async (topicId) => {
    try {
      await fetch(`/api/examos/workspaces/${workspace.id}/topics/${topicId}/review`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (refreshWorkspace) refreshWorkspace();
      setActiveTopicReview(null);
    } catch (e) {
      console.error("Failed to complete topic review:", e);
    }
  };

  const handleMarkReadingDone = async (itemId) => {
    try {
      await fetch(`/api/examos/workspaces/${workspace.id}/planner/${itemId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'done' })
      });
      if (refreshWorkspace) refreshWorkspace();
    } catch (e) {
      console.error("Failed to complete daily reading task:", e);
    }
  };

  // If there are no flashcards and we have uploaded study materials, render the live status tracking view
  const renderGenerationProgress = () => {
    return (
      <div className="bg-gradient-to-br from-[#1a1133] to-[#030303] border border-zinc-800/50 rounded-3xl p-8 max-w-2xl mx-auto text-center space-y-6 shadow-xl my-12">
        <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
          {/* Spinner */}
          <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
          <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-black text-white uppercase tracking-wider">
            {isProcessing ? 'AI is Processing Materials' : 'Generating Study Content'}
          </h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
            {isProcessing 
              ? 'We are extracting topics, chapters, and key concepts from your uploaded files to create your custom daily schedule and flashcards.' 
              : 'Your uploaded materials are ready! We are now generating your daily study plan, practice questions, and flashcard decks.'
            }
          </p>
        </div>

        {/* Current Material List & Status */}
        <div className="bg-[#0a0a0a] border border-zinc-800/50/50 rounded-2xl p-4 text-left space-y-3 max-w-md mx-auto">
          <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Uploaded Materials</p>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {materials.map(mat => (
              <div key={mat.id} className="flex justify-between items-center text-xs font-semibold">
                <span className="text-zinc-300 truncate max-w-[240px]">{mat.title}</span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                  mat.processingStatus === 'ready' 
                    ? 'bg-emerald-500/10 text-emerald-400' 
                    : mat.processingStatus === 'failed'
                    ? 'bg-rose-500/10 text-rose-400'
                    : 'bg-amber-500/10 text-amber-400 animate-pulse'
                }`}>
                  {mat.processingStatus === 'ready' ? 'Ready' : mat.processingStatus === 'failed' ? 'Failed' : 'Processing...'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[10px] font-black text-purple-450 uppercase tracking-widest animate-pulse">
          {genStatusText || (isProcessing ? 'Analyzing documents...' : 'Initializing pipeline...')}
        </p>
      </div>
    );
  };

  const showGenerationView = ((revision.flashcards || []).length === 0) && hasMaterials;

  // Compute visible Daily Readings (show only one active day at a time)
  const dailyReadings = revision.dailyReadings || [];
  const uniqueDays = [...new Set(dailyReadings.map(r => r.day))];
  const activeDay = uniqueDays.find(day => 
    dailyReadings.some(r => r.day === day && r.status !== 'done')
  ) || (uniqueDays.length > 0 ? uniqueDays[uniqueDays.length - 1] : null);

  const visibleReadings = activeDay 
    ? dailyReadings.filter(r => r.day === activeDay)
    : [];

  return (
    <>
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* HEADER SECTION */}
      <div>
        <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white mb-2">Revision Library</h1>
        <p className="text-sm text-zinc-500 font-medium max-w-2xl">
          Summaries, Flashcards, and Saved Explanations. Your dedicated space for consolidating core concepts and mastering the syllabus.
        </p>
      </div>

      {showGenerationView ? (
        renderGenerationProgress()
      ) : (
        <>
          {/* TOP GRID: LEFT CONTENT & RIGHT QUEUE */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* LEFT COLUMN: SPACED REPETITION & AI SUMMARY */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Spaced Repetition Card */}
              <div className="bg-white dark:bg-[#0a0a0a] rounded-3xl border border-zinc-200 dark:border-zinc-800/50 p-6 shadow-sm">
                <div className="flex flex-col md:flex-row gap-8">
                  
                  {/* Card Left: Subject Info */}
                  <div className="flex-1 border border-zinc-100 dark:border-zinc-800/50 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute top-0 left-0 w-1 h-full bg-purple-600"></div>
                    <div className="flex justify-between items-start mb-12">
                      <span className="px-2.5 py-1 bg-purple-600 text-white text-[10px] font-black tracking-wider rounded-md">{revision.spacedRepetition.courseCode}</span>
                      <MapPin className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-zinc-900 dark:text-white mb-2">{revision.spacedRepetition.title}</h3>
                      <p className="text-xs text-zinc-500 font-medium leading-relaxed mb-6">{revision.spacedRepetition.subtitle}</p>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-600 rounded-full" style={{ width: `${revision.spacedRepetition.progress}%` }}></div>
                        </div>
                        <span className="text-[10px] font-black text-zinc-400">{revision.spacedRepetition.progress}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Right: Repetition Stats & Action */}
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <div className="flex justify-between items-end mb-4">
                        <h3 className="text-lg font-black text-zinc-900 dark:text-white">Spaced Repetition</h3>
                        <span className="text-[10px] font-bold text-zinc-400">{revision.spacedRepetition.updated}</span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3 mb-5">
                        <div className="border border-zinc-100 dark:border-zinc-800 rounded-xl p-3 text-center">
                          <p className="text-lg font-black text-red-500 mb-0.5">{revision.spacedRepetition.easy}</p>
                          <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">EASY</p>
                        </div>
                        <div className="border border-zinc-100 dark:border-zinc-800 rounded-xl p-3 text-center">
                          <p className="text-lg font-black text-amber-500 mb-0.5">{revision.spacedRepetition.medium}</p>
                          <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">MEDIUM</p>
                        </div>
                        <div className="border border-zinc-100 dark:border-zinc-800 rounded-xl p-3 text-center">
                          <p className="text-lg font-black text-purple-600 dark:text-purple-400 mb-0.5">{revision.spacedRepetition.hard}</p>
                          <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">HARD</p>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-500 font-medium leading-relaxed mb-6">
                        {revision.spacedRepetition.message}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={handleStartAll}
                        className="flex-1 bg-purple-600 hover:bg-purple-700 text-white rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-black transition-colors shadow-sm cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" /> Start Session
                      </button>
                      <button className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-xl flex items-center justify-center transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Generated Summary & Daily study breakdown */}
              <div 
                onClick={handleOpenSummary}
                className="bg-white dark:bg-[#0a0a0a] rounded-2xl border border-zinc-200 dark:border-zinc-800/50 p-6 shadow-sm hover:shadow-md transition-all space-y-6 cursor-pointer hover:border-purple-500/35"
              >
                <div className="flex flex-col md:flex-row gap-5 items-start">
                  {/* Illustration */}
                  <div className="w-full md:w-48 h-32 rounded-xl bg-zinc-800 relative overflow-hidden shrink-0 flex items-center justify-center border border-zinc-700">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-500 via-zinc-900 to-zinc-900"></div>
                    <div className="relative flex items-end justify-center w-full h-full pb-4 gap-2">
                      <div className="w-1.5 h-6 bg-purple-500/50 rounded-t-sm animate-pulse"></div>
                      <div className="w-1.5 h-10 bg-purple-500/70 rounded-t-sm"></div>
                      <div className="w-1.5 h-16 bg-purple-400 rounded-t-sm"></div>
                      <div className="w-1.5 h-12 bg-yellow-400/80 rounded-t-sm animate-pulse"></div>
                      <div className="w-1.5 h-8 bg-yellow-500/50 rounded-t-sm"></div>
                    </div>
                  </div>

                  {/* Summary Details */}
                  <div className="flex-1 w-full">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-black tracking-wider rounded">{revision.aiSummary.courseCode}</span>
                      <span className="text-[10px] font-bold text-zinc-400 flex items-center gap-1">
                        • <Sparkles className="w-3 h-3 text-purple-500" /> AI Generated Summary
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-zinc-900 dark:text-white mb-2">{revision.aiSummary.title}</h3>
                    <p className="text-xs text-zinc-500 font-medium leading-relaxed mb-4">
                      {revision.aiSummary.description}
                    </p>
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
                          <Clock className="w-3.5 h-3.5" /> {revision.aiSummary.readTime}
                        </span>
                        <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
                          <TrendingUp className="w-3.5 h-3.5" /> Mastery: {revision.aiSummary.mastery}
                        </span>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!summaryData) {
                            fetchAiSummary().then(() => setTimeout(() => window.print(), 500));
                          } else {
                            window.print();
                          }
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300 rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-purple-600/20 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" /> Export PDF Cheat Sheet
                      </button>
                    </div>
                  </div>
                </div>

                {/* Daily Readings Schedule */}
                {visibleReadings.length > 0 && (
                  <div className="border-t border-zinc-100 dark:border-zinc-800/50/40 pt-6 space-y-4">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-255 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-purple-500" /> Daily Reading & Concept Tasks {activeDay ? `- ${activeDay}` : ''}
                      </h4>
                      <p className="text-[10px] text-zinc-400 mt-0.5">Real-time daily syllabus coverage based on your dynamic study plan.</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {visibleReadings.map(item => (
                        <div 
                          key={item.id} 
                          className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 transition ${
                            item.status === 'done'
                              ? 'bg-zinc-50/50 dark:bg-purple-950/5 border-zinc-150 dark:border-purple-950/20 opacity-75'
                              : 'bg-zinc-50 dark:bg-[#0a0a0a] border-zinc-100 dark:border-zinc-800/50/40'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded">
                                {item.day}
                              </span>
                              <h5 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mt-2">{item.title}</h5>
                              <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">{item.description}</p>
                            </div>
                          </div>

                          <div className="flex justify-between items-center pt-2 border-t border-zinc-100 dark:border-zinc-800/50/20">
                            <span className="text-[9px] text-zinc-400 font-bold">{item.estimatedMinutes} mins study</span>
                            {item.status === 'done' ? (
                              <span className="text-[9px] font-black uppercase text-emerald-500 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" /> Completed
                              </span>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkReadingDone(item.id);
                                }}
                                className="px-2.5 py-1 bg-white hover:bg-zinc-50 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-650 dark:text-purple-300 rounded text-[9px] font-black uppercase tracking-wider transition cursor-pointer"
                              >
                                Mark Read
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>


            </div>

            {/* RIGHT COLUMN: REVISION QUEUE (REAL-TIME UPDATE) */}
            <div className="bg-white dark:bg-[#0a0a0a] rounded-3xl border border-zinc-200 dark:border-zinc-800/50 p-6 shadow-sm flex flex-col h-full">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white">Revision Queue</h3>
                  <p className="text-[9px] text-zinc-400 mt-0.5">High-priority syllabus topics requiring review.</p>
                </div>
                <Layers className="w-4 h-4 text-zinc-400" />
              </div>

              <div className="space-y-3 flex-1">
                {revision.queue.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => setActiveTopicReview(item)}
                    className="border border-zinc-100 dark:border-zinc-800 rounded-xl p-4 hover:border-purple-200 dark:hover:border-purple-900/50 transition-colors cursor-pointer group bg-zinc-50/20 dark:bg-transparent"
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <p className="text-[9px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-wider">{item.category}</p>
                      <span className="text-[9px] font-black text-amber-500 uppercase tracking-wider bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10">Weak Topic</span>
                    </div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white mb-2">{item.title}</h4>
                    <p className="text-xs text-zinc-500 italic mb-3 line-clamp-2">{item.snippet}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-zinc-400">{item.saved}</span>
                      <span className="text-[10px] font-black text-purple-600 dark:text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">Review Now</span>
                    </div>
                  </div>
                ))}

                {revision.queue.length === 0 && (
                  <div className="text-center py-8 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl space-y-2">
                    <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                    <h5 className="text-xs font-black uppercase text-zinc-800 dark:text-zinc-200">Queue is Clear!</h5>
                    <p className="text-[10px] text-zinc-400 max-w-[180px] mx-auto">All key topics are mastered or reviewed.</p>
                  </div>
                )}

                {/* Empty State / Add More */}
                <button className="w-full border border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <div className="w-6 h-6 rounded-full border border-zinc-300 dark:border-zinc-600 flex items-center justify-center text-zinc-400">
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[10px] font-bold text-zinc-400">Add more to queue</span>
                </button>

              </div>

              <button className="w-full mt-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-black text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                View All Bookmarks
              </button>
            </div>

          </div>

          {/* BOTTOM SECTION: RECENTLY STUDIED DECKS */}
          <div className="pt-4">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="text-lg font-black text-zinc-900 dark:text-white">Recently Studied Decks</h2>
                <p className="text-xs text-zinc-500 font-medium mt-1">Jump back into your most active subjects.</p>
              </div>
              <button className="text-[11px] font-black text-purple-600 dark:text-purple-400 hover:underline">
                View All Subjects
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {revision.decks.map((deck, idx) => {
                const isFirst = idx === 0;
                const isSecond = idx === 1;
                const colorBg = isFirst ? 'bg-purple-600' : isSecond ? 'bg-amber-100 dark:bg-amber-500/20' : 'bg-slate-100 dark:bg-slate-800';
                const iconColor = isFirst ? 'text-white' : isSecond ? 'text-amber-600 dark:text-amber-500' : 'text-slate-600 dark:text-slate-400';
                const barColor = isFirst ? 'bg-purple-600' : isSecond ? 'bg-amber-500' : 'bg-slate-500';
                const btnBg = isFirst ? 'bg-[#f3f0ff] dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/40' : 'bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700';
                const btnText = isFirst ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-600 dark:text-zinc-300';
                
                return (
                  <div key={deck.id} className="bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800/50 rounded-2xl p-5 hover:shadow-md transition-all duration-300 hover:-translate-y-1 group flex flex-col">
                    <div className={`w-10 h-10 rounded-xl ${colorBg} flex items-center justify-center mb-4 shrink-0`}>
                      {getIcon(deck.icon, `w-5 h-5 ${iconColor}`)}
                    </div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white mb-1">{deck.title}</h4>
                    <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-4">{deck.cards} CARDS • {deck.mastery}% MASTERY</p>
                    <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-6 mt-auto">
                      <div className={`h-full ${barColor} rounded-full`} style={{ width: `${deck.mastery}%` }}></div>
                    </div>
                    <button 
                      onClick={() => handleStartDeck(deck)}
                      className={`w-full py-2 ${btnBg} ${btnText} rounded-lg text-xs font-black transition-colors cursor-pointer`}
                    >
                      Continue
                    </button>
                  </div>
                );
              })}
              
              {/* Add New Deck */}
              <button className="border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-2xl p-5 flex flex-col items-center justify-center gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:border-purple-300 dark:hover:border-purple-700/50 transition-all duration-300 group min-h-[180px]">
                <div className="w-12 h-12 rounded-full bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <Plus className="w-5 h-5 text-zinc-400 group-hover:text-purple-500" />
                </div>
                <div className="text-center">
                  <h4 className="text-xs font-black text-zinc-900 dark:text-white mb-0.5">Create New Deck</h4>
                  <p className="text-[10px] text-zinc-400 font-medium">Manual or AI Import</p>
                </div>
              </button>

            </div>
          </div>
        </>
      )}

      {/* CENTER INTERACTIVE STUDY SESSION MODAL (SPACED REPETITION) */}
      {isStudyActive && (
        <div className="fixed inset-0 bg-[#07040f]/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800/50 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative space-y-6 animate-in fade-in zoom-in-95 duration-200">
            
            <button 
              onClick={() => setIsStudyActive(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">{studyDeckTitle}</span>
              <h3 className="text-base font-black text-zinc-900 dark:text-white uppercase tracking-wide">Review Session</h3>
            </div>

            {currentCardIdx < studySessionCards.length ? (
              <div className="space-y-6">
                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wide">
                    <span>Card {currentCardIdx + 1} of {studySessionCards.length}</span>
                    <span>{Math.round(((currentCardIdx) / studySessionCards.length) * 100)}% Done</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-purple-600 transition-all duration-300" 
                      style={{ width: `${((currentCardIdx) / studySessionCards.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Flip Card Container */}
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="min-h-[220px] flex flex-col items-center justify-center p-8 rounded-2xl border text-center transition-all cursor-pointer select-none bg-gradient-to-b from-zinc-50 to-white dark:from-[#1a1133] dark:to-[#150d2c] border-zinc-150 dark:border-zinc-800/50/60 shadow-inner hover:border-purple-500/30 group relative"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(isFlipped ? studySessionCards[currentCardIdx].back : studySessionCards[currentCardIdx].front);
                    }}
                    className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-purple-500 transition-colors"
                    title="Read Aloud"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                  <span className="text-[9px] font-black uppercase text-purple-500/70 tracking-widest mb-3">
                    {isFlipped ? 'Answer Key' : 'Question'}
                  </span>
                  
                  <p className="text-sm font-black text-zinc-800 dark:text-zinc-100 leading-relaxed px-2">
                    {isFlipped 
                      ? studySessionCards[currentCardIdx].back 
                      : studySessionCards[currentCardIdx].front
                    }
                  </p>

                  <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-bold mt-6 opacity-60 group-hover:opacity-100 transition-opacity">
                    ✨ Click to flip card
                  </span>
                </div>

                {/* Study rating controls */}
                <div className="flex gap-3 pt-2">
                  {!isFlipped ? (
                    <button 
                      onClick={() => setIsFlipped(true)}
                      className="w-full py-3 bg-purple-600 hover:bg-purple-750 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
                    >
                      Reveal Answer
                    </button>
                  ) : (
                    <>
                      <button 
                        onClick={() => handleRateCard('easy')}
                        className="flex-1 py-3 bg-emerald-500/10 border border-emerald-500/35 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        🎓 Easy
                      </button>
                      <button 
                        onClick={() => handleRateCard('medium')}
                        className="flex-1 py-3 bg-amber-500/10 border border-amber-500/35 hover:bg-amber-500/20 text-amber-605 dark:text-amber-400 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        🎲 Medium
                      </button>
                      <button 
                        onClick={() => handleRateCard('hard')}
                        className="flex-1 py-3 bg-rose-500/10 border border-rose-500/35 hover:bg-rose-500/20 text-rose-600 dark:text-rose-455 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        🔥 Hard
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              // Completion stats screen
              <div className="text-center space-y-6 py-4">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-555 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-wider">Session Completed!</h4>
                  <p className="text-xs text-zinc-550 dark:text-zinc-400 font-semibold leading-relaxed">
                    Awesome job! You reviewed all {studySessionCards.length} cards in this deck.
                  </p>
                </div>
                <button 
                  onClick={() => setIsStudyActive(false)}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition shadow cursor-pointer"
                >
                  Finish Study Session
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* QUICK TOPIC REVIEW MODAL */}
      {activeTopicReview && (
        <div className="fixed inset-0 bg-[#07040f]/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800/50 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative space-y-6 animate-in fade-in zoom-in-95 duration-200">
            
            <button 
              onClick={() => setActiveTopicReview(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">{activeTopicReview.category}</span>
              <h3 className="text-base font-black text-zinc-900 dark:text-white uppercase tracking-wide">Topic Explanation</h3>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-zinc-50 dark:bg-[#0a0a0a] rounded-2xl border border-zinc-150 dark:border-zinc-800/50/40">
                <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-2">{activeTopicReview.title}</h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
                  {activeTopicReview.snippet}
                </p>
              </div>

              <div className="bg-purple-500/5 border border-purple-500/10 p-4 rounded-2xl space-y-2">
                <h5 className="text-[10px] font-black uppercase tracking-wider text-purple-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> AI Revision Strategy
                </h5>
                <p className="text-[11px] text-zinc-455 dark:text-zinc-355 leading-relaxed font-semibold">
                  Read related textbook notes and try practice questions for this topic. Once you mark as reviewed, this topic will drop in revision priority.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setActiveTopicReview(null)}
                className="flex-1 py-3 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer"
              >
                Close
              </button>
              <button 
                onClick={() => handleCompleteTopicReview(activeTopicReview.id)}
                className="flex-1 py-3 bg-purple-600 hover:bg-purple-750 text-white rounded-xl text-xs font-black uppercase tracking-wider transition shadow cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Mark Reviewed
              </button>
            </div>

          </div>
        </div>
      )}

      {/* AI REVISION SUMMARY MODAL */}
      {isSummaryModalOpen && (
        <div className="fixed inset-0 bg-[#07040f]/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800/50 rounded-3xl p-6 md:p-8 max-w-4xl w-full shadow-2xl relative space-y-6 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
              
              <button 
                onClick={() => setIsSummaryModalOpen(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition cursor-pointer z-10"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1 shrink-0">
                <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Workspace Synthesis</span>
                <h3 className="text-base font-black text-zinc-900 dark:text-white uppercase tracking-wide">AI Revision Summary</h3>
              </div>

              <div className="flex-1 overflow-hidden min-h-0 flex flex-col md:flex-row gap-6">
                {loadingSummary && (
                  <div className="flex-1 py-20 flex flex-col items-center justify-center text-center space-y-3">
                    <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider animate-pulse">Retrieving revision summary...</p>
                  </div>
                )}

                {generatingSummary && (
                  <div className="flex-1 py-20 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
                      <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-black text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">Synthesizing Notes</p>
                      <p className="text-xs text-purple-455 font-black animate-pulse uppercase tracking-wider">{summaryGenStage}</p>
                    </div>
                  </div>
                )}

                {!loadingSummary && !generatingSummary && parsedTopics.length === 0 && (
                  <div className="flex-1 py-12 text-center space-y-6">
                    <div className="w-16 h-16 bg-purple-500/10 text-purple-500 rounded-full flex items-center justify-center mx-auto border border-purple-500/20">
                      <BookOpen className="w-8 h-8" />
                    </div>
                    <div className="space-y-2 max-w-sm mx-auto">
                      <h4 className="text-sm font-black text-zinc-800 dark:text-zinc-100 uppercase tracking-wider">No Summary Generated Yet</h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
                        Build a comprehensive, dynamic revision summary covering all textbook concepts and materials uploaded to this workspace.
                      </p>
                    </div>
                    <button 
                      onClick={handleGenerateSummary}
                      className="px-6 py-3 bg-purple-600 hover:bg-purple-750 text-white rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md cursor-pointer flex items-center justify-center gap-2 mx-auto"
                    >
                      <Sparkles className="w-4 h-4" /> Generate AI Summary
                    </button>
                  </div>
                )}

                {!loadingSummary && !generatingSummary && parsedTopics.length > 0 && (
                  <>
                    {/* LEFT SIDEBAR: TOPICS SELECTOR (Desktop: Sidebar, Mobile: Top Dropdown) */}
                    <div className="w-full md:w-60 shrink-0 flex flex-col space-y-2 md:border-r md:border-zinc-100 md:dark:border-zinc-800/50/40 md:pr-4">
                      <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-400 md:hidden">Select Topic</label>
                      <div className="block md:hidden">
                        <select
                          value={activeTopicIdx}
                          onChange={(e) => {
                            setActiveTopicIdx(Number(e.target.value));
                            setActiveTabType('simple');
                          }}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800/50 bg-zinc-50 dark:bg-[#0a0a0a] text-xs font-black text-zinc-850 dark:text-zinc-100 focus:outline-none"
                        >
                          {parsedTopics.map((topic, i) => (
                            <option key={i} value={i} className="dark:bg-[#0a0a0a]">{topic.title}</option>
                          ))}
                        </select>
                      </div>

                      <div className="hidden md:flex flex-col space-y-1.5 overflow-y-auto max-h-[55vh] pr-1">
                        <p className="text-[9px] font-black text-zinc-450 uppercase tracking-wider mb-2">Syllabus Topics</p>
                        {parsedTopics.map((topic, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              setActiveTopicIdx(i);
                              setActiveTabType('simple');
                            }}
                            className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-black transition-all flex items-center justify-between group cursor-pointer ${
                              activeTopicIdx === i
                                ? 'bg-purple-600 text-white shadow-sm'
                                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100/50 dark:hover:bg-purple-900/10'
                            }`}
                          >
                            <span className="truncate max-w-[140px]">{topic.title}</span>
                            <ChevronRight size={13} className={`shrink-0 transition-transform ${activeTopicIdx === i ? 'translate-x-0.5 text-white' : 'text-zinc-400 group-hover:translate-x-0.5'}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* RIGHT SIDE: INTERACTIVE CONTENT & TAB CONTROLS */}
                    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                      {/* Sub-nav Pills (Scrollable horizontally) */}
                      <div className="flex items-center space-x-1.5 border-b border-zinc-100 dark:border-zinc-800/50/40 pb-3 overflow-x-auto scrollbar-none shrink-0">
                        {[
                          { id: 'simple', label: '👶 ELI5', exists: true },
                          { id: 'academic', label: '🎓 Deep Concept', exists: !!currentTopic?.academic },
                          { id: 'focus', label: '🎯 Exam Focus', exists: !!currentTopic?.focus },
                          { id: 'example', label: '💡 Examples', exists: !!currentTopic?.example },
                          { id: 'pitfall', label: '⚠️ Pitfalls', exists: !!currentTopic?.pitfall },
                          { id: 'realworld', label: '🌍 Beyond Syllabus', exists: !!currentTopic?.realWorld }
                        ]
                          .filter(tab => tab.exists)
                          .map(tab => (
                            <button
                              key={tab.id}
                              onClick={() => setActiveTabType(tab.id)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors shrink-0 cursor-pointer ${
                                activeTabType === tab.id
                                  ? 'bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300 border border-purple-500/20'
                                  : 'text-zinc-550 dark:text-zinc-450 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                      </div>

                      {/* Content Reader Container */}
                      <div className="flex-1 overflow-y-auto mt-4 pr-1 min-h-0">
                        {currentTopic && (
                          <div className="space-y-4 text-xs font-semibold leading-relaxed text-zinc-700 dark:text-zinc-300">
                            
                            {activeTabType === 'simple' && (
                              <div className="space-y-3 animate-in fade-in duration-200">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">Explain Like I'm Five</h4>
                                  <button onClick={() => speakText(currentTopic.simple)} className="p-1 text-zinc-400 hover:text-purple-500 transition-colors" title="Read Aloud"><Volume2 className="w-4 h-4" /></button>
                                </div>
                                <blockquote className="border-l-4 border-purple-500 bg-purple-500/5 p-4 rounded-r-2xl italic leading-relaxed text-zinc-650 dark:text-zinc-350">
                                  {currentTopic.simple}
                                </blockquote>
                              </div>
                            )}

                            {activeTabType === 'academic' && (
                              <div className="space-y-3 animate-in fade-in duration-200">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">Academic Concept Breakdown</h4>
                                  <button onClick={() => speakText(currentTopic.academic)} className="p-1 text-zinc-400 hover:text-purple-500 transition-colors" title="Read Aloud"><Volume2 className="w-4 h-4" /></button>
                                </div>
                                <div className="space-y-2 whitespace-pre-line text-zinc-650 dark:text-zinc-350">
                                  {currentTopic.academic}
                                </div>
                              </div>
                            )}

                            {activeTabType === 'focus' && (
                              <div className="space-y-3 animate-in fade-in duration-200">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">Exam Strategy & Focus Area</h4>
                                  <button onClick={() => speakText(currentTopic.focus)} className="p-1 text-zinc-400 hover:text-purple-500 transition-colors" title="Read Aloud"><Volume2 className="w-4 h-4" /></button>
                                </div>
                                <div className="space-y-2 whitespace-pre-line text-zinc-650 dark:text-zinc-350">
                                  {currentTopic.focus}
                                </div>
                              </div>
                            )}

                            {activeTabType === 'example' && (
                              <div className="space-y-3 animate-in fade-in duration-200">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">Practical Scenario & Sandbox Code</h4>
                                  <button onClick={() => speakText(currentTopic.example)} className="p-1 text-zinc-400 hover:text-purple-500 transition-colors" title="Read Aloud"><Volume2 className="w-4 h-4" /></button>
                                </div>
                                <pre className="p-4 bg-zinc-950 dark:bg-black text-zinc-200 dark:text-emerald-400 font-mono text-[10px] rounded-xl overflow-x-auto border border-zinc-900 shadow-inner whitespace-pre-wrap leading-relaxed">
                                  {currentTopic.example}
                                </pre>
                              </div>
                            )}

                            {activeTabType === 'pitfall' && (
                              <div className="space-y-3 animate-in fade-in duration-200">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-xs font-black text-rose-500 uppercase tracking-wider">Common Student Pitfalls</h4>
                                  <button onClick={() => speakText(currentTopic.pitfall)} className="p-1 text-zinc-400 hover:text-purple-500 transition-colors" title="Read Aloud"><Volume2 className="w-4 h-4" /></button>
                                </div>
                                <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-2xl text-rose-700 dark:text-rose-300 flex items-start gap-3">
                                  <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
                                  <div className="space-y-1.5">
                                    <p className="leading-relaxed whitespace-pre-line">{currentTopic.pitfall}</p>
                                  </div>
                                </div>
                              </div>
                            )}

                            {activeTabType === 'realworld' && (
                              <div className="space-y-3 animate-in fade-in duration-200">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                                    Real World Context <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-[8px] font-black tracking-widest border border-emerald-500/20">INDUSTRY KNOWLEDGE</span>
                                  </h4>
                                  <button onClick={() => speakText(currentTopic.realWorld)} className="p-1 text-zinc-400 hover:text-purple-500 transition-colors" title="Read Aloud"><Volume2 className="w-4 h-4" /></button>
                                </div>
                                <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl text-emerald-800 dark:text-emerald-200 flex flex-col gap-3">
                                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                    Warning: Not in your Lecturer's Handout
                                  </div>
                                  <div className="space-y-1.5">
                                    <p className="leading-relaxed whitespace-pre-line text-sm opacity-90">{currentTopic.realWorld}</p>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* ANALOGY GENERATOR WIDGET */}
                            <div className="mt-8 border border-purple-500/15 bg-gradient-to-r from-purple-500/5 to-indigo-500/5 rounded-2xl p-4 space-y-3 animate-in slide-in-from-bottom-2 duration-300">
                              <div className="flex items-center justify-between">
                                <h5 className="text-[10px] font-black uppercase tracking-wider text-purple-650 dark:text-purple-400 flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5" /> Stuck? Generate Analogy or Memory Hook
                                </h5>
                                {!analogyMap[currentTopic.title] && !loadingAnalogy && (
                                  <button
                                    onClick={() => handleGenerateAnalogy(currentTopic.title, currentTopic.simple || currentTopic.academic)}
                                    className="px-2.5 py-1 bg-purple-600 text-white hover:bg-purple-750 rounded-lg text-[9px] font-black uppercase tracking-wider transition cursor-pointer"
                                  >
                                    Generate Hook
                                  </button>
                                )}
                              </div>
                              
                              {loadingAnalogy && !analogyMap[currentTopic.title] && (
                                <div className="flex items-center gap-2 text-[10px] text-purple-500 dark:text-purple-400 font-black uppercase tracking-wider animate-pulse">
                                  <div className="w-3 h-3 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                                  <span>Creating custom learning hook...</span>
                                </div>
                              )}

                              {analogyMap[currentTopic.title] && (
                                <div className="text-[11px] text-zinc-650 dark:text-zinc-350 leading-relaxed italic bg-white/70 dark:bg-black/35 p-3 rounded-xl border border-purple-500/10 space-y-1">
                                  <p className="font-extrabold uppercase text-[8px] text-purple-500/70 tracking-widest">Cognitive Association Hook</p>
                                  <p>💡 {analogyMap[currentTopic.title]}</p>
                                </div>
                              )}
                            </div>

                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 shrink-0 flex justify-end gap-3">
                {parsedTopics.length > 0 && (
                  <button 
                    onClick={handleGenerateSummary}
                    className="px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-55 hover:dark:bg-zinc-800 text-zinc-600 dark:text-zinc-350 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5"
                  >
                    <RefreshCcw className="w-3.5 h-3.5" /> Regenerate
                  </button>
                )}
                <button 
                  onClick={() => setIsSummaryModalOpen(false)}
                  className="px-5 py-2.5 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-850 dark:text-white rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer"
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        )}


    </div>
      
      {/* Hidden Printable Cheat Sheet */}
      <div id="printable-cheat-sheet" className="hidden bg-white text-black p-8 font-sans">
        <h1 className="text-3xl font-black border-b-2 border-black pb-4 mb-6 uppercase tracking-wider">
          {workspace.courseTitle || workspace.title} - Night Before Cheat Sheet
        </h1>
        {summaryData ? parseSummaryText(summaryData.noteText).map((topic, i) => (
          <div key={i} className="mb-8" style={{ pageBreakInside: 'avoid' }}>
            <h2 className="text-xl font-bold mb-3 text-purple-900 border-b border-zinc-200 pb-2">{topic.title}</h2>
            <div className="space-y-3 text-sm">
              <p><strong>ELI5:</strong> {topic.simple}</p>
              <p><strong>Key Concepts:</strong> {topic.focus}</p>
              {topic.pitfall && <p className="text-red-700"><strong>⚠️ Pitfalls:</strong> {topic.pitfall}</p>}
            </div>
          </div>
        )) : <p>Loading summary data for print...</p>}
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-cheat-sheet, #printable-cheat-sheet * {
            visibility: visible;
          }
          #printable-cheat-sheet {
            display: block !important;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </>
  );
};

export default ExamRevision;

