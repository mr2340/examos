import React, { useState, useEffect } from 'react';
import { useOutletContext, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAlert } from '../../hooks/useAlert';
import { 
  Target, 
  Clock, 
  AlertTriangle, 
  HelpCircle, 
  Play, 
  BookOpen, 
  CheckCircle2, 
  XCircle, 
  X,
  Sparkles,
  RefreshCcw,
  Zap,
  HelpCircle as QuestionIcon,
  Flag,
  ChevronRight,
  FileText,
  Flame,
  Brain,
  Lightbulb,
  MousePointerClick,
  TrendingUp,
  Download
} from 'lucide-react';

const ExamPractice = () => {
  const { workspace, practice, mutations } = useOutletContext();
  const { showAlert } = useAlert();
  const { token, user } = useAuth();
  const location = useLocation();
  const refreshWorkspace = mutations?.refresh;
  const [activeMode, setActiveMode] = useState(null); 
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [sessionState, setSessionState] = useState('lobby'); // 'lobby', 'active', 'results'
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // questionId -> answerText
  const [confidenceRatings, setConfidenceRatings] = useState({}); // questionId -> 'know' | 'guess'
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes mock timer
  const [isTimed, setIsTimed] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  const [mockDuration, setMockDuration] = useState(30);
  const [mockQuestionCount, setMockQuestionCount] = useState(20);
  const [mockTopicId, setMockTopicId] = useState('all');
  const [showMockConfig, setShowMockConfig] = useState(false);
  const [drillTopicId, setDrillTopicId] = useState('all');

  // AI Guess Paper State
  const [showGuessConfig, setShowGuessConfig] = useState(false);
  const [guessMode, setGuessMode] = useState('mixed'); // 'mixed', 'objective', 'theory'
  const [guessCount, setGuessCount] = useState(20);
  const [isGeneratingGuess, setIsGeneratingGuess] = useState(false);
  const [guessPaperResult, setGuessPaperResult] = useState(null);

  const filters = ['All Subjects', 'Microeconomics', 'Data Analysis', 'Ethics'];
  const [selectedFilter, setSelectedFilter] = useState('All Subjects');

  const realQuizzes = (practice?.quizzes || []).filter(q => q.sourceMode !== 'mock');

  const todayFocusTopics = (workspace.studyPlanItems || [])
    .filter(item => item.status === 'pending')
    .map(item => ({ id: item.topicId || 'all', title: item.title }));

  // Auto-start quiz if navigated with corresponding state
  useEffect(() => {
    if (location.state?.autoStartQuiz && realQuizzes.length > 0 && sessionState === 'lobby') {
      const topicId = location.state.topicId;
      const title = location.state.title;
      
      const matchingQuiz = realQuizzes.find(q => 
        (topicId && q.topicId === topicId) ||
        (title && q.title.toLowerCase().includes(title.toLowerCase())) ||
        (title && title.toLowerCase().includes(q.title.toLowerCase()))
      ) || realQuizzes[0];

      if (matchingQuiz) {
        handleStartMode(matchingQuiz);
      }
    }
  }, [location.state, realQuizzes, sessionState]);

  const modes = [
    { id: 'quick', title: 'Quick Quiz', desc: 'Test your understanding in 5–10 minutes.', duration: '10 mins', icon: Zap, color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/20' },
    { id: 'mock', title: 'Timed Mock Exam', desc: 'Simulate the real exam environment with time pressure.', duration: '30 mins', icon: Clock, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' },
    { id: 'rescue', title: 'Weak Topic Rescue', desc: 'Focus only on the concepts you keep missing.', duration: '15 mins', icon: AlertTriangle, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
    { id: 'drill', title: 'Topic Drill', desc: 'Target one topic repeatedly until confidence improves.', duration: '20 mins', icon: Target, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/20' }
  ];

  // Timer effect
  useEffect(() => {
    let timer;
    if (sessionState === 'active' && isTimed && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [sessionState, isTimed, timeLeft]);

  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);

  const handleStartMode = async (quiz) => {
    setActiveMode({ title: quiz.title, id: quiz.id });
    setActiveQuizId(quiz.id);
       let parsedQuestions = [];
    
    // Core built-in modes that should trigger AI generation
    if (['mock', 'quick', 'rescue', 'drill'].includes(quiz.id)) {
      setIsGeneratingQuestions(true);
      
      let topicName = 'all';
      let count = 10;
      let duration = 10 * 60; // default 10 mins in seconds

      if (quiz.id === 'mock') {
        count = mockQuestionCount;
        duration = mockDuration * 60;
        if (mockTopicId !== 'all') {
          const matchingTopic = workspace.topics?.find(t => t.id === mockTopicId) || todayFocusTopics.find(t => t.id === mockTopicId);
          topicName = matchingTopic ? (matchingTopic.name || matchingTopic.title) : mockTopicId;
        }
      } else if (quiz.id === 'drill') {
        count = 10;
        duration = 20 * 60;
        if (drillTopicId !== 'all') {
          const matchingTopic = workspace.topics?.find(t => t.id === drillTopicId);
          topicName = matchingTopic ? (matchingTopic.name || matchingTopic.title) : drillTopicId;
        }
      } else if (quiz.id === 'rescue') {
        count = 10;
        duration = 15 * 60;
        const weakArea = (workspace.topicMasteries || [])
          .sort((a, b) => a.masteryScore - b.masteryScore)[0]?.topic?.name;
        topicName = weakArea || 'all';
      } else if (quiz.id === 'quick') {
        count = 10;
        duration = 10 * 60;
        topicName = 'all';
      }

      try {
        const res = await fetch(`/api/examos/workspaces/${workspace.id}/practice/generate-dynamic`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ topicName: topicName === 'all' ? (workspace.courseTitle || workspace.title) : topicName, count })
        });
        const data = await res.json();
        if (data.success && data.questions) {
          parsedQuestions = data.questions.map((q, idx) => {
            let opts = [];
            try { opts = typeof q.optionsJson === 'string' ? JSON.parse(q.optionsJson) : q.optionsJson; } catch(e){}
            if (opts.length === 0) opts = q.options || [];
            return {
              id: `dynamic-q-${idx}-${Date.now()}`,
              prompt: q.questionText || q.prompt,
              options: opts,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              topic: topicName === 'all' ? 'General Practice' : topicName
            };
          });
        }
      } catch (err) {
        console.error("Failed to generate dynamic questions:", err);
        showAlert("Failed to generate dynamic questions.", "error");
      } finally {
        setIsGeneratingQuestions(false);
      }
      
      setIsTimed(true);
      setTimeLeft(duration);
    } else if (quiz.questions) {
      // It's a real quiz object from the DB
      parsedQuestions = quiz.questions.map(q => {
        let opts = [];
        try { opts = typeof q.optionsJson === 'string' ? JSON.parse(q.optionsJson) : q.optionsJson; } catch(e){}
        if (opts.length === 0) opts = q.options || [];
        return {
          id: q.id,
          prompt: q.prompt,
          options: opts,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          topic: quiz.title || 'General'
        };
      });
      setIsTimed(false);
    } else {
      return showAlert("No questions found.", "error");
    }

    if (parsedQuestions.length > 0) {
      setQuizQuestions(parsedQuestions);
      setCurrentIdx(0);
      setUserAnswers({});
      setConfidenceRatings({});
      setSelectedOption(null);
    } else {
      return showAlert("No questions found.", "error");
    }

    const timeLimitSec = quiz.id === 'mock' ? mockDuration * 60 : 0;
    setIsTimed(quiz.id === 'mock');
    setTimeLeft(timeLimitSec);
    
    setSessionState('active');
  };

  const handleJumpToQuestion = (idx) => {
    if (idx >= 0 && idx < quizQuestions.length) {
      setCurrentIdx(idx);
      const nextQId = quizQuestions[idx].id;
      setSelectedOption(userAnswers[nextQId] || null);
    }
  };

  const handleGenerateGuessPaper = async () => {
    setIsGeneratingGuess(true);
    setGuessPaperResult(null);
    try {
      const response = await fetch(`/api/examos/workspaces/${workspace.id}/practice/generate-guess-paper`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ mode: guessMode, count: guessCount })
      });
      const data = await response.json();
      if (data.success && data.guessPaper) {
        setGuessPaperResult(data.guessPaper);
      } else {
        showAlert(data.error || "Failed to generate guess paper", "error");
      }
    } catch (err) {
      console.error(err);
      showAlert("Error contacting AI Service", "error");
    } finally {
      setIsGeneratingGuess(false);
    }
  };

  const downloadGuessPaper = () => {
    if (!guessPaperResult) return;
    
    let mdContent = `# ${guessPaperResult.title || 'AI Predicted Exam Paper'}\n\n`;
    
    if (guessPaperResult.theoryQuestions && guessPaperResult.theoryQuestions.length > 0) {
      mdContent += `## Section A: Theory Questions\n\n`;
      guessPaperResult.theoryQuestions.forEach((q, i) => {
        mdContent += `**Q${i + 1}. ${q.questionText}**\n\n`;
        mdContent += `*Expected Points:*\n`;
        q.expectedPoints?.forEach(p => mdContent += `- ${p}\n`);
        mdContent += `\n*Grading Rubric:* ${q.gradingRubric}\n\n`;
      });
    }

    if (guessPaperResult.objectiveQuestions && guessPaperResult.objectiveQuestions.length > 0) {
      mdContent += `## Section B: Objective Questions\n\n`;
      guessPaperResult.objectiveQuestions.forEach((q, i) => {
        mdContent += `**Q${i + 1}. ${q.questionText}**\n`;
        q.options?.forEach((opt, j) => {
          mdContent += `   ${String.fromCharCode(65 + j)}) ${opt}\n`;
        });
        mdContent += `\n*Correct Answer:* ${q.correctAnswer}\n*Explanation:* ${q.explanation}\n\n`;
      });
    }

    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Guess_Paper_${new Date().getTime()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAnswerSelect = (option) => {
    setSelectedOption(option);
    if (quizQuestions[currentIdx]) {
      const questionId = quizQuestions[currentIdx].id;
      setUserAnswers(prev => ({ ...prev, [questionId]: option }));
    }
  };

  const handleConfidenceSelect = (rating) => {
    const questionId = quizQuestions[currentIdx].id;
    setConfidenceRatings(prev => ({ ...prev, [questionId]: rating }));
  };

  const handleNextQuestion = () => {
    const questionId = quizQuestions[currentIdx].id;
    if (selectedOption) {
      setUserAnswers(prev => ({ ...prev, [questionId]: selectedOption }));
    }

    if (currentIdx < quizQuestions.length - 1) {
      handleJumpToQuestion(currentIdx + 1);
    } else {
      handleSubmitQuiz();
    }
  };

  const handleSubmitQuiz = async (overrideAnswers = null) => {
    const finalAnswers = overrideAnswers || { ...userAnswers };
    if (!overrideAnswers && quizQuestions[currentIdx] && selectedOption) {
      finalAnswers[quizQuestions[currentIdx].id] = selectedOption;
      setUserAnswers(finalAnswers);
    } else if (overrideAnswers) {
      setUserAnswers(overrideAnswers);
    }

    let calculatedScore = 0;
    const submissionAnswers = [];
    
    quizQuestions.forEach(q => {
      const uAns = finalAnswers[q.id];
      const isCorrect = uAns === q.correctAnswer;
      if (isCorrect) calculatedScore += 1;
      
      submissionAnswers.push({
        questionId: q.id,
        userAnswer: uAns || "",
        isCorrect,
        confidenceRating: confidenceRatings[q.id] || 3
      });
    });

    setScore(calculatedScore);
    setSessionState('results');
    
    try {
      await fetch(`/api/examos/workspaces/${workspace.id}/practice/attempt`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          quizId: activeQuizId,
          score: calculatedScore,
          totalQuestions: quizQuestions.length,
          answers: submissionAnswers
        })
      });

      // Mark corresponding study focus task as done
      if (location.state?.studyPlanItemId) {
        await fetch(`/api/examos/workspaces/${workspace.id}/planner/${location.state.studyPlanItemId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'done' })
        });
      }

      if (refreshWorkspace) refreshWorkspace();
    } catch (err) {
      console.error(err);
    }
  };

  const handleExitPractice = () => {
    setSessionState('lobby');
    setActiveMode(null);
  };

  if (isGeneratingQuestions) {
    return (
      <div className="p-8 text-center bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] max-w-md mx-auto space-y-4 my-12 animate-pulse">
        <Sparkles className="w-12 h-12 text-[#5b21b6] mx-auto animate-spin" />
        <h3 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-wider">Generating Exam...</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
          Our AI is constructing a unique, highly relevant set of dynamic questions based on your study materials. Hang tight!
        </p>
      </div>
    );
  }

  if (sessionState === 'active') {
    const q = quizQuestions[currentIdx];
    if (!q || quizQuestions.length === 0) {
      return (
        <div className="p-8 text-center bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] max-w-md mx-auto space-y-4 my-12">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-wider">No Questions Available</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
            There are no practice questions available for this mode yet. Please try an AI Generated Quiz or check back later.
          </p>
          <button 
            onClick={handleExitPractice}
            className="px-6 py-2.5 bg-[#5b21b6] hover:bg-purple-750 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm cursor-pointer"
          >
            Back to Practice Modes
          </button>
        </div>
      );
    }
    const progressPercent = Math.round(((currentIdx + 1) / quizQuestions.length) * 100);
    const isMockMode = activeMode?.id === 'mock';
    
    if (isMockMode) {
      return (
        <ExamMockSimulator 
          questions={quizQuestions}
          durationMinutes={mockDuration}
          onSubmit={(answers) => handleSubmitQuiz(answers)}
          onCancel={handleExitPractice}
        />
      );
    }

    const answeredCount = quizQuestions.filter(q => userAnswers[q.id]).length;
    const unansweredCount = quizQuestions.length - answeredCount;

    return (
      <div className={`p-4 md:p-8 max-w-4xl mx-auto space-y-6`}>
        
        {/* TOP SESSION HEADER */}
        {isMockMode ? (
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-rose-950/20 border border-rose-500/30 p-5 rounded-2xl gap-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20 shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-rose-505 bg-rose-600 text-white font-black px-2 py-0.5 rounded uppercase tracking-widest">
                    PROCTOR ACTIVE
                  </span>
                  <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-wider">{activeMode.title}</h4>
                </div>
                <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-100 mt-1 uppercase tracking-wide">
                  {workspace.courseTitle || workspace.title}
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-4 self-end md:self-auto">
              {isTimed && (
                <div className="bg-rose-500/10 text-rose-600 dark:text-rose-400 font-mono px-3.5 py-2 rounded-xl border border-rose-500/30 text-sm font-black flex items-center gap-2 animate-pulse">
                  <Clock className="w-4 h-4" />
                  {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                </div>
              )}
              <button 
                onClick={handleExitPractice}
                className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-black uppercase tracking-wider rounded-xl transition border border-rose-500/20 cursor-pointer"
              >
                End Exam
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-between items-center bg-white dark:bg-[#150d2c] p-4 rounded-xl border border-zinc-200 dark:border-[#2c204d]">
            <div>
              <h4 className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">{activeMode.title}</h4>
              <h3 className="text-xs font-black text-zinc-800 dark:text-zinc-200 mt-1 uppercase tracking-wide">{workspace.courseTitle || workspace.title}</h3>
            </div>
            <div className="flex items-center space-x-4">
              {isTimed && (
                <div className="bg-rose-500/10 text-rose-600 dark:text-rose-455 font-mono px-3 py-1.5 rounded-xl border border-rose-500/20 text-xs font-bold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                </div>
              )}
              <button 
                onClick={handleExitPractice}
                className="text-xs font-black text-rose-500 hover:underline uppercase tracking-wider"
              >
                Quit Session
              </button>
            </div>
          </div>
        )}

        {/* PROGRESS BAR */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-zinc-500 dark:text-zinc-450 uppercase tracking-wide">
            <span>Question {currentIdx + 1} of {quizQuestions.length}</span>
            <span>{progressPercent}% Complete</span>
          </div>
          <div className="w-full h-2 bg-zinc-200 dark:bg-[#0b0716] rounded-full overflow-hidden">
            <div className="h-full bg-[#5b21b6] transition-all duration-300" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        {/* TWO-COLUMN PROCTOR LAYOUT / ONE-COLUMN QUIZ LAYOUT */}
        <div className={isMockMode ? "grid grid-cols-1 lg:grid-cols-3 gap-6" : "space-y-6"}>
          
          {/* MAIN QUESTION SECTION (Col-span-2 in mock mode) */}
          <div className={isMockMode ? "lg:col-span-2 space-y-6" : "space-y-6"}>
            
            {/* QUESTION CARD */}
            <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-6 md:p-8 shadow-sm space-y-6">
              <div className="space-y-2">
                <span className="text-[9px] bg-purple-500/10 text-purple-600 dark:text-purple-400 px-2.5 py-1 rounded-xl font-bold uppercase tracking-wider border border-purple-500/10 inline-block">
                  {q.topic}
                </span>
                <h2 className="text-base font-black text-zinc-800 dark:text-zinc-100 leading-snug">
                  {q.prompt}
                </h2>
              </div>

              {/* OPTIONS GRID */}
              <div className="grid grid-cols-1 gap-3">
                {q.options.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswerSelect(option)}
                      className={`w-full text-left p-4 rounded-xl border transition-all text-xs font-bold flex items-center justify-between cursor-pointer ${
                        isSelected 
                          ? 'bg-purple-500/10 border-purple-600 text-purple-700 dark:text-purple-300' 
                          : 'bg-zinc-50 hover:bg-zinc-100 dark:bg-[#1a1133] border-zinc-100 dark:border-[#2c204d]/40 dark:hover:bg-purple-900/10 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* CONFIDENCE RATING SELECTOR */}
              <div className="pt-4 border-t border-zinc-100 dark:border-[#2c204d]/50">
                <p className="text-[9px] text-zinc-400 dark:text-zinc-550 font-black uppercase tracking-wider mb-3">Confidence level</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleConfidenceSelect('know')}
                    className={`flex-1 py-2.5 text-xs font-black uppercase tracking-wider border rounded-xl transition-colors cursor-pointer ${
                      confidenceRatings[q.id] === 'know' 
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                        : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-[#2c204d] text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    🎓 I Know This
                  </button>
                  <button
                    onClick={() => handleConfidenceSelect('guess')}
                    className={`flex-1 py-2.5 text-xs font-black uppercase tracking-wider border rounded-xl transition-colors cursor-pointer ${
                      confidenceRatings[q.id] === 'guess' 
                        ? 'bg-amber-500/10 border-amber-500 text-amber-605 dark:text-amber-450'
                        : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-[#2c204d] text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    🎲 I am Guessing
                  </button>
                </div>
              </div>
            </div>

            {/* BOTTOM ACTIONS BAR */}
            <div className="flex justify-between items-center">
              <button 
                onClick={() => {
                  if (currentIdx > 0) {
                    handleJumpToQuestion(currentIdx - 1);
                  }
                }}
                disabled={currentIdx === 0}
                className="text-xs font-black uppercase tracking-wider text-zinc-400 disabled:opacity-45 cursor-pointer"
              >
                Previous
              </button>
              
              <button 
                onClick={handleNextQuestion}
                disabled={!isMockMode && !selectedOption}
                className="px-6 py-2.5 bg-[#5b21b6] hover:bg-purple-700 disabled:opacity-50 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm cursor-pointer"
              >
                {currentIdx === quizQuestions.length - 1 ? 'Submit & Process' : 'Next Question'}
              </button>
            </div>

          </div>

          {/* RIGHT COLUMN: QUESTION NAVIGATION GRID (Only in mock mode) */}
          {isMockMode && (
            <div className="bg-white dark:bg-[#150d2c] rounded-2xl border border-zinc-200 dark:border-[#2c204d] p-6 shadow-sm space-y-6 h-fit">
              <div>
                <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                  Question Navigation
                </h3>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-550 font-bold uppercase tracking-wider mt-1">
                  Click any question to jump directly
                </p>
              </div>

              {/* STATS SUMMARY */}
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-zinc-150 dark:border-[#2c204d]/40 text-center">
                <div>
                  <p className="text-xs font-mono font-black text-purple-600 dark:text-purple-400">{answeredCount}</p>
                  <p className="text-[8px] text-zinc-400 dark:text-zinc-500 font-extrabold uppercase tracking-wider">Answered</p>
                </div>
                <div>
                  <p className="text-xs font-mono font-black text-zinc-500 dark:text-zinc-450">{unansweredCount}</p>
                  <p className="text-[8px] text-zinc-400 dark:text-zinc-500 font-extrabold uppercase tracking-wider">Left</p>
                </div>
                <div>
                  <p className="text-xs font-mono font-black text-amber-500">{Object.values(confidenceRatings).filter(r => r === 'guess').length}</p>
                  <p className="text-[8px] text-zinc-400 dark:text-zinc-500 font-extrabold uppercase tracking-wider">Guesses</p>
                </div>
              </div>

              {/* GRID */}
              <div className="grid grid-cols-5 gap-2 max-h-[240px] overflow-y-auto pr-1">
                {quizQuestions.map((q, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isAnswered = !!userAnswers[q.id];
                  const isGuess = confidenceRatings[q.id] === 'guess';
                  
                  let btnBg = 'bg-zinc-50 dark:bg-[#0b0716] border-zinc-200 dark:border-[#2c204d] text-zinc-400 dark:text-zinc-500 hover:bg-zinc-100 dark:hover:bg-purple-955/20';
                  if (isAnswered) {
                    btnBg = isGuess
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-450 font-bold hover:bg-amber-500/20'
                      : 'bg-purple-500/10 border-purple-500/40 text-[#5b21b6] dark:text-purple-400 font-bold hover:bg-purple-500/20';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleJumpToQuestion(idx)}
                      className={`h-9 w-full rounded-xl border text-xs font-mono font-black flex items-center justify-center transition-all cursor-pointer ${btnBg} ${
                        isCurrent ? 'ring-2 ring-[#5b21b6] dark:ring-purple-400 border-transparent scale-105' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSubmitQuiz}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-750 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md cursor-pointer"
                >
                  Submit & Finish
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    );
  }

  if (sessionState === 'results') {
    const accuracy = Math.round((score / quizQuestions.length) * 100);
    const studentName = user?.name || "Scholar";
    const missedQuestions = quizQuestions.filter(q => userAnswers[q.id] !== q.correctAnswer);
    const missedTopics = Array.from(new Set(missedQuestions.map(q => q.topic)));

    // Calculate dynamic diagnoses
    let memoryFailure = 0;
    let conceptMisunderstanding = 0;
    let carelessSlip = 0;

    quizQuestions.forEach(q => {
      const userAnswer = userAnswers[q.id];
      const isCorrect = userAnswer === q.correctAnswer;
      const confidence = confidenceRatings[q.id];

      if (!isCorrect) {
        if (confidence === 'know') {
          carelessSlip += 1;
        } else if (confidence === 'guess') {
          conceptMisunderstanding += 1;
        } else {
          memoryFailure += 1;
        }
      }
    });

    let coachAdvice = "";
    if (accuracy === 100) {
      coachAdvice = `Absolutely phenomenal, ${studentName}! A perfect score. Your dedication is inspiring—keep this exact momentum going into the real exam. You've completely mastered these topics!`;
    } else if (accuracy >= 80) {
      coachAdvice = `Incredible work, ${studentName}! You're showing strong mastery. Just a few minor adjustments needed in ${missedTopics.join(', ') || 'some areas'}. Focus on those slipups and you'll be hitting 100% in no time!`;
    } else if (accuracy >= 50) {
      coachAdvice = `Good effort, ${studentName}! You've built a solid foundation, but there's room to grow. Dedicate some focused review to ${missedTopics.join(', ') || 'the missed topics'}. Remember: every mistake is just a step closer to understanding. You got this!`;
    } else {
      coachAdvice = `Keep your head up, ${studentName}! This is exactly why we practice. These topics are challenging, but you have the capability to conquer them. Let's start by doing a Weak Topic Rescue on ${missedTopics.slice(0, 2).join(', ') || 'the core concepts'}. You are much better than you think!`;
    }

    return (
      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
        
        {/* PREMIUM PERFORMANCE BANNER */}
        <div className="bg-zinc-950 dark:bg-gradient-to-br dark:from-[#1a1133] dark:to-[#0b0716] rounded-[2rem] border border-zinc-800 dark:border-[#2c204d] p-8 md:p-10 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-400"></div>
          <div>
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-widest text-zinc-100">Practice Metrics Completed!</h2>
            <p className="text-sm text-zinc-400 dark:text-purple-200/70 mt-2 font-medium">Mistake analytics and cognitive metrics have been generated.</p>
            <div className="flex flex-wrap gap-8 md:gap-12 mt-8 text-[11px] font-black uppercase tracking-widest">
              <div>
                <p className="text-zinc-500 dark:text-zinc-400">Accuracy</p>
                <p className="text-3xl font-black text-white dark:text-purple-300 mt-2">{accuracy}%</p>
              </div>
              <div>
                <p className="text-zinc-500 dark:text-zinc-400">Questions</p>
                <p className="text-3xl font-black text-white dark:text-purple-300 mt-2">{quizQuestions.length}</p>
              </div>
              <div>
                <p className="text-zinc-500 dark:text-zinc-400">Score</p>
                <p className="text-3xl font-black text-white dark:text-purple-300 mt-2">{score}/{quizQuestions.length}</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-center bg-white/5 dark:bg-black/20 p-8 rounded-3xl border border-white/10 shrink-0">
            <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-400 dark:from-purple-300 dark:to-purple-500 font-mono tracking-tighter">{accuracy}%</span>
            <span className="text-[10px] text-zinc-400 dark:text-purple-300/60 uppercase tracking-widest mt-3 font-black">Readiness Index</span>
          </div>
        </div>

        {/* AI COACH LOVING ADVICE BANNER */}
        <div className="bg-purple-50 dark:bg-purple-900/10 border border-purple-200 dark:border-purple-500/20 rounded-3xl p-6 md:p-8 flex items-start gap-6 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-white dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-100 dark:border-purple-500/20 shrink-0 shadow-sm">
            <Sparkles className="w-7 h-7 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="space-y-2 pt-1">
            <h4 className="text-xs font-black text-purple-800 dark:text-purple-300 uppercase tracking-widest flex items-center gap-2">
              <span>Personal AI Coach Insight</span>
            </h4>
            <p className="text-[15px] text-purple-950/80 dark:text-zinc-300 font-medium leading-relaxed">
              {coachAdvice}
            </p>
          </div>
        </div>

        {/* TOPIC MISTAKE BREAKDOWN */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          <div className="xl:col-span-2 space-y-6">
            
            {/* SECTION: TOPIC ACCURACY MAP */}
            <section className="bg-white dark:bg-[#110a20] rounded-3xl border border-zinc-200 dark:border-[#2c204d]/60 p-6 md:p-8 shadow-sm">
              <h3 className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-6">Topic Accuracy Map</h3>
              
              <div className="space-y-4">
                {quizQuestions.map((q, idx) => {
                  const userAnswer = userAnswers[q.id];
                  const isCorrect = userAnswer === q.correctAnswer;
                  const confidence = confidenceRatings[q.id];

                  return (
                    <div key={idx} className={`p-5 md:p-6 rounded-2xl border transition-all shadow-sm ${isCorrect ? 'bg-zinc-50 dark:bg-[#160d27] border-zinc-100 dark:border-[#2c204d]/40' : 'bg-white dark:bg-[#1a1133] border-rose-100 dark:border-rose-900/30 ring-1 ring-rose-50 dark:ring-rose-900/10'}`}>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className={`text-[9px] px-3 py-1.5 rounded-full font-black uppercase tracking-widest border inline-block ${isCorrect ? 'bg-zinc-200/50 dark:bg-purple-500/10 text-zinc-600 dark:text-purple-300 border-zinc-200 dark:border-purple-500/10' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-500/20'}`}>
                            {q.topic}
                          </span>
                          <h4 className="text-[15px] font-bold text-zinc-800 dark:text-zinc-100 mt-4 leading-relaxed">{q.prompt}</h4>
                        </div>
                        {isCorrect ? (
                          <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-100 dark:border-emerald-500/20">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center shrink-0 border border-rose-100 dark:border-rose-500/20">
                            <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                          </div>
                        )}
                      </div>

                      {/* Explicit Diagnostic Guides */}
                      {!isCorrect && (
                        <div className="mt-5 p-4 md:p-5 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl border border-rose-100/50 dark:border-rose-900/30 text-xs space-y-2 font-medium text-rose-800 dark:text-rose-200">
                          <p className="uppercase text-[10px] font-black tracking-widest flex items-center gap-2 text-rose-600 dark:text-rose-400">
                            <AlertTriangle className="w-4 h-4" />
                            {confidence === 'know' ? 'Slip Diagnosis: Careless Slip' : confidence === 'guess' ? 'Slip Diagnosis: Concept Misunderstanding' : 'Slip Diagnosis: Memory Gap'}
                          </p>
                          <p className="text-[12px] leading-relaxed opacity-90 pl-6">
                            {confidence === 'know' 
                              ? "You marked that you knew this concept but selected the incorrect option. This suggests a careless slip or a slight misremembering of syntax or logic. Review the specific options carefully."
                              : confidence === 'guess'
                              ? "You marked this as a guess. This highlights a concept gap where the core theory or principles aren't fully solid. We recommend doing a focused Topic Drill on this concept."
                              : "This question was missed without a confidence rating, representing a typical memory recall failure. Reviewing flashcards on this topic is advised."
                            }
                          </p>
                        </div>
                      )}

                      <div className="mt-5 text-[13px] text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium bg-zinc-100/50 dark:bg-[#0b0716] p-4 md:p-5 rounded-xl border border-zinc-200/50 dark:border-[#2c204d]/40">
                        <span className="font-black text-zinc-800 dark:text-zinc-300 uppercase tracking-widest text-[10px] mr-2">Explanation:</span>{q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

          </div>

          {/* MISTAKE TYPE CLASSIFICATION & RECOVERY */}
          <div className="space-y-6">
            
            {/* MISTAKE CLASSIFICATION */}
            <section className="bg-white dark:bg-[#110a20] rounded-3xl border border-zinc-200 dark:border-[#2c204d]/60 p-6 md:p-8 shadow-sm">
              <h3 className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-6">Mistake Diagnosis</h3>
              <div className="space-y-3 text-xs font-semibold">
                <div className="flex justify-between items-center p-3.5 bg-zinc-50 dark:bg-[#160d27] rounded-xl border border-zinc-100 dark:border-[#2c204d]/40">
                  <span className="text-zinc-600 dark:text-zinc-400 flex items-center gap-2.5"><Brain className="w-4 h-4 text-blue-500"/> Memory Failure</span>
                  <span className="font-black text-zinc-900 dark:text-zinc-100 bg-white dark:bg-[#1a1133] px-3 py-1 rounded-md border border-zinc-200 dark:border-[#2c204d]/60">{memoryFailure}</span>
                </div>
                <div className="flex justify-between items-center p-3.5 bg-zinc-50 dark:bg-[#160d27] rounded-xl border border-zinc-100 dark:border-[#2c204d]/40">
                  <span className="text-zinc-600 dark:text-zinc-400 flex items-center gap-2.5"><Lightbulb className="w-4 h-4 text-amber-500"/> Concept Gap</span>
                  <span className="font-black text-zinc-900 dark:text-zinc-100 bg-white dark:bg-[#1a1133] px-3 py-1 rounded-md border border-zinc-200 dark:border-[#2c204d]/60">{conceptMisunderstanding}</span>
                </div>
                <div className="flex justify-between items-center p-3.5 bg-zinc-50 dark:bg-[#160d27] rounded-xl border border-zinc-100 dark:border-[#2c204d]/40">
                  <span className="text-zinc-600 dark:text-zinc-400 flex items-center gap-2.5"><MousePointerClick className="w-4 h-4 text-rose-500"/> Careless Slip</span>
                  <span className="font-black text-zinc-900 dark:text-zinc-100 bg-white dark:bg-[#1a1133] px-3 py-1 rounded-md border border-zinc-200 dark:border-[#2c204d]/60">{carelessSlip}</span>
                </div>
              </div>
            </section>

            {/* RECOVERY ACTION CTA */}
            <section className="bg-white dark:bg-[#110a20] rounded-3xl border border-zinc-200 dark:border-[#2c204d]/60 p-6 md:p-8 shadow-sm space-y-4">
              <h3 className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-6">Recovery Actions</h3>
              <button 
                onClick={handleExitPractice}
                className="w-full py-4 bg-zinc-900 hover:bg-black dark:bg-purple-600 dark:hover:bg-purple-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                Back to Practice Modes
              </button>
              <button 
                onClick={() => handleStartMode(activeMode)}
                className="w-full py-4 bg-white dark:bg-transparent border border-zinc-200 dark:border-[#2c204d]/80 text-zinc-700 dark:text-purple-300 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-50 dark:hover:bg-[#1a1133] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                Retry Practice Deck
              </button>
            </section>

          </div>

        </div>

      </div>
    );
  }



  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      
      {/* PRACTICE CENTER HEADER & SUBJECT FILTERS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">Practice Center</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-semibold">
            Test your knowledge and rescue weak areas.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-extrabold uppercase tracking-wider">Filter by Subject:</span>
          <div className="flex flex-wrap gap-2">
            {filters.map(f => {
              const isSelected = selectedFilter === f;
              return (
                <button
                  key={f}
                  onClick={() => setSelectedFilter(f)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition ${
                    isSelected 
                      ? 'bg-[#5b21b6] text-white shadow-sm' 
                      : 'bg-zinc-205 dark:bg-[#1a1133] hover:bg-zinc-200 dark:hover:bg-purple-900/10 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-[#2c204d]'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* AI GENERATED QUIZZES (REAL DATA) */}
      {realQuizzes.length > 0 && (
        <div className="mb-8 space-y-4">
          <h2 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">AI Generated Quizzes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {realQuizzes.map(quiz => (
              <div key={quiz.id} className="bg-white dark:bg-[#150d2c] border border-purple-500/30 rounded-3xl p-6 flex flex-col justify-between shadow-sm hover:border-purple-500/60 transition-all duration-200">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/20 text-[#5b21b6] dark:text-purple-400 flex items-center justify-center">
                      <Zap className="w-4.5 h-4.5" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900/5 dark:bg-white/5 border border-zinc-900/10 text-zinc-900 dark:text-white text-[9px] rounded-full font-black uppercase tracking-wider">
                      {quiz.quizType}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">{quiz.title}</h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed mt-1">
                      {quiz.questionCount} Questions • Source: {quiz.sourceMode}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleStartMode(quiz)}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold text-center mt-6 transition cursor-pointer"
                >
                  Start Practice
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ROW 1: WEAK TOPIC RESCUE & TIMED MOCK TEST */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weak Topic Rescue (Yellow Banner style card) */}
        <div className="bg-[#ffd60a] border border-yellow-500/20 rounded-3xl p-6 md:p-8 flex flex-col justify-between min-h-[220px] relative overflow-hidden group shadow-md text-zinc-950">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900/5 border border-zinc-900/10 text-zinc-900 text-[10px] rounded-full font-black uppercase tracking-wider">
              ✨ AI Recommended
            </span>
            <h2 className="text-xl md:text-2xl font-black tracking-tight leading-tight">
              Weak Topic Rescue
            </h2>
            <p className="text-xs font-semibold leading-relaxed opacity-85 max-w-md">
              Targeted AI-generated quiz focusing on the 14 concepts you struggled with last week. Boost your accuracy now.
            </p>
          </div>

          <div className="flex items-center justify-between mt-8 border-t border-zinc-950/10 pt-4">
            <button
              onClick={() => handleStartMode({ id: 'rescue', title: 'Weak Topic Rescue' })}
              className="px-5 py-2.5 bg-zinc-950 hover:bg-zinc-900 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center gap-1.5"
            >
              Start Rescue Session <ChevronRight size={14} />
            </button>
            <span className="text-[10px] font-black uppercase tracking-wider flex items-center gap-1 opacity-75">
              <Clock size={12} /> 15m - 20m
            </span>
          </div>
        </div>

        {/* Timed Mock Test */}
        <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-3xl p-6 md:p-8 flex flex-col justify-between min-h-[220px] shadow-sm relative group hover:border-purple-500/20 transition-all duration-200">
          <div className="absolute top-4 right-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[9px] rounded-full font-black uppercase tracking-wider border border-rose-500/20">
              EXAM MODE
            </span>
          </div>

          <div className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/20 text-[#5b21b6] dark:text-purple-400 flex items-center justify-center border border-transparent dark:border-purple-500/20">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">
                Timed Mock Test
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed mt-1.5 max-w-md">
                A full-length exam simulation with real-world timing and proctoring features. Best for final preparation.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-8 border-t border-zinc-100 dark:border-[#2c204d]/40 pt-4">
            <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
              <Clock size={12} className="text-[#5b21b6] dark:text-purple-400" /> 2h 00m
            </span>
            <button
              onClick={() => setShowMockConfig(true)}
              className="w-9 h-9 rounded-full bg-[#5b21b6] hover:bg-purple-700 text-white flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-105 cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

      </div>

      {/* ROW 2: QUICK QUIZ, TOPIC DRILL, PAST QUESTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Quick Quiz */}
        <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-3xl p-6 flex flex-col justify-between shadow-sm hover:border-purple-500/20 transition-all duration-200">
          <div className="space-y-4">
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/20 text-[#5b21b6] dark:text-purple-400 flex items-center justify-center">
              <Zap className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">Quick Quiz</h3>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold leading-relaxed mt-1">
                10-15 random questions from any subject to keep your mind sharp.
              </p>
            </div>

            {/* Daily Completion */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-[9px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                <span>Daily Completion</span>
                <span className="font-mono font-black text-zinc-700 dark:text-zinc-300">4/5</span>
              </div>
              <div className="w-full h-1.5 bg-zinc-100 dark:bg-[#0b0716] rounded-full overflow-hidden">
                <div className="h-full bg-[#5b21b6] dark:bg-purple-400" style={{ width: '80%' }}></div>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleStartMode({ id: 'quick', title: 'Quick Quiz' })}
            className="w-full py-2.5 bg-transparent border border-[#5b21b6] hover:bg-purple-50 dark:hover:bg-purple-950/10 text-[#5b21b6] dark:text-purple-400 rounded-xl text-xs font-bold text-center mt-6 transition cursor-pointer"
          >
            Launch Quick Quiz
          </button>
        </div>

        {/* Topic Drill */}
        <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-3xl p-6 flex flex-col justify-between shadow-sm hover:border-purple-500/20 transition-all duration-200">
          <div className="space-y-4">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-500 dark:text-blue-400 flex items-center justify-center">
              <Target className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">Topic Drill</h3>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold leading-relaxed mt-1">
                Deep dive into a specific topic of your choice. Custom difficulty.
              </p>
            </div>

            {/* Select Topic dropdown */}
            <div className="pt-2">
              <select 
                value={drillTopicId}
                onChange={(e) => setDrillTopicId(e.target.value)}
                className="w-full border border-zinc-200 dark:border-[#2c204d] bg-zinc-50 dark:bg-[#0b0716] text-zinc-700 dark:text-zinc-300 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#5b21b6]"
              >
                <option value="all">Choose Topic...</option>
                {workspace.topics?.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={() => handleStartMode({ id: 'drill', title: 'Topic Drill' })}
            className="w-full py-2.5 bg-[#1e293b] hover:bg-slate-800 text-white rounded-xl text-xs font-bold text-center mt-6 transition cursor-pointer"
          >
            Configure Drill
          </button>
        </div>

        {/* Past Questions & Guess Paper */}
        <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-3xl p-6 flex flex-col justify-between shadow-sm hover:border-purple-500/20 transition-all duration-200">
          <div className="space-y-4">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-500 dark:text-amber-400 flex items-center justify-center">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">Exam Predictor & Past Qs</h3>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 font-semibold leading-relaxed">
                Generate highly accurate guess papers mimicking your board and lecturer's style.
              </p>
            </div>

            {/* Badges/info */}
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="px-2.5 py-1 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-black uppercase tracking-wider">
                High Accuracy Mode
              </span>
              <span className="px-2.5 py-1 rounded-lg border border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[9px] font-black uppercase tracking-wider">
                Theory & Obj
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowGuessConfig(true)}
            className="w-full py-2.5 bg-[#1e293b] hover:bg-slate-800 text-white rounded-xl text-xs font-bold text-center mt-6 transition cursor-pointer"
          >
            Generate Guess Paper
          </button>
        </div>

      </div>

      {/* RECENT STREAKS PROGRESS SECTION */}
      <div className="bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-zinc-800 dark:text-zinc-250">Recent Practice Streaks</h3>
        <div className="flex flex-wrap items-center gap-6 justify-between lg:justify-start">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-50 dark:bg-amber-955/20 text-amber-500 rounded-2xl border border-amber-200/20">
              <Flame size={22} className="animate-pulse fill-current" />
            </div>
            <div>
              <p className="text-lg font-black text-zinc-850 dark:text-zinc-150 font-mono">8 Days</p>
              <p className="text-[9px] text-zinc-400 dark:text-zinc-550 font-bold uppercase tracking-wider leading-none">Current Streak</p>
            </div>
          </div>
          
          <div className="h-10 w-px bg-zinc-200 dark:bg-[#2c204d] hidden lg:block" />

          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 dark:bg-purple-955/20 text-[#5b21b6] dark:text-purple-400 rounded-2xl border border-purple-200/20">
              <Target size={22} />
            </div>
            <div>
              <p className="text-lg font-black text-zinc-850 dark:text-zinc-150 font-mono">1,248</p>
              <p className="text-[9px] text-zinc-400 dark:text-zinc-550 font-bold uppercase tracking-wider leading-none">Total Questions</p>
            </div>
          </div>

          <div className="h-10 w-px bg-zinc-200 dark:bg-[#2c204d] hidden lg:block" />

          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-955/20 text-emerald-550 dark:text-emerald-450 rounded-2xl border border-emerald-200/20">
              <TrendingUp size={22} />
            </div>
            <div>
              <p className="text-lg font-black text-zinc-850 dark:text-zinc-150 font-mono">78.4%</p>
              <p className="text-[9px] text-zinc-400 dark:text-zinc-550 font-bold uppercase tracking-wider leading-none">Accuracy Rate</p>
            </div>
          </div>
        </div>
      </div>

      {/* MOCK EXAM CONFIGURATOR MODAL */}
      {showMockConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative">
            <button 
              onClick={() => setShowMockConfig(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-[#1a1133] text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="px-2.5 py-1 rounded-lg border border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[9px] font-black uppercase tracking-wider inline-block">
                Configure Simulation
              </span>
              <h3 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-wider">Timed Mock Test Setup</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
                Select your focus areas, timing parameters, and test size to begin a dynamic proctored session.
              </p>
            </div>

            <div className="space-y-5">
              {/* Topic Select */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Target Topic Focus</label>
                <select 
                  value={mockTopicId} 
                  onChange={(e) => setMockTopicId(e.target.value)}
                  className="w-full border border-zinc-200 dark:border-[#2c204d] bg-zinc-50 dark:bg-[#0b0716] text-zinc-700 dark:text-zinc-300 rounded-xl p-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#5b21b6]"
                >
                  <option value="all">All Syllabus Topics (Full Coverage)</option>
                  {todayFocusTopics.map((t, idx) => (
                    <option key={idx} value={t.id}>{`Today's Focus: ${t.title}`}</option>
                  ))}
                  {workspace.topics?.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              {/* Grid for duration and questions */}
              <div className="grid grid-cols-2 gap-4">
                {/* Duration */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">Duration (Minutes)</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {[10, 20, 30, 50].map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setMockDuration(dur)}
                        className={`flex-1 py-2 rounded-xl text-xs font-black transition border ${
                          mockDuration === dur 
                            ? 'bg-[#5b21b6] text-white border-transparent shadow-sm'
                            : 'bg-zinc-50 dark:bg-[#0b0716] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-[#2c204d] hover:bg-zinc-100 dark:hover:bg-purple-900/10'
                        }`}
                      >
                        {dur}m
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question Count */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">Questions Count</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {[10, 20, 30, 50].map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setMockQuestionCount(count)}
                        className={`flex-1 py-2 rounded-xl text-xs font-black transition border ${
                          mockQuestionCount === count 
                            ? 'bg-[#5b21b6] text-white border-transparent shadow-sm'
                            : 'bg-zinc-50 dark:bg-[#0b0716] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-[#2c204d] hover:bg-zinc-100 dark:hover:bg-purple-900/10'
                        }`}
                      >
                        {count} Qs
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-150 dark:border-[#2c204d]/40 flex gap-3">
              <button
                onClick={() => setShowMockConfig(false)}
                className="flex-1 py-3 border border-zinc-200 dark:border-[#2c204d] hover:bg-zinc-50 dark:hover:bg-purple-900/10 text-zinc-700 dark:text-zinc-400 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowMockConfig(false);
                  handleStartMode({ id: 'mock', title: 'Timed Mock Test Simulation' });
                }}
                className="flex-1 py-3 bg-[#5b21b6] hover:bg-purple-750 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md hover:shadow-purple-500/20 cursor-pointer"
              >
                Begin Exam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GUESS PAPER CONFIGURATOR MODAL */}
      {showGuessConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative">
            <button 
              onClick={() => setShowGuessConfig(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-[#1a1133] text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="px-2.5 py-1 rounded-lg border border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[9px] font-black uppercase tracking-wider inline-block">
                Predictor Config
              </span>
              <h3 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-wider">AI Guess Paper</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
                Configure your guess paper format. The AI will mimic board standards and predict high-probability questions.
              </p>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">Question Format</label>
                <div className="flex gap-2">
                  {['mixed', 'objective', 'theory'].map(m => (
                    <button
                      key={m}
                      onClick={() => setGuessMode(m)}
                      className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition border ${
                        guessMode === m 
                          ? 'bg-[#5b21b6] text-white border-transparent shadow-sm'
                          : 'bg-zinc-50 dark:bg-[#0b0716] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-[#2c204d] hover:bg-zinc-100 dark:hover:bg-purple-900/10'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">Total Questions</label>
                <div className="flex gap-1.5 flex-wrap">
                  {[20, 30, 40, 50, 60].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setGuessCount(count)}
                      className={`flex-1 py-2 rounded-xl text-xs font-black transition border ${
                        guessCount === count 
                          ? 'bg-[#5b21b6] text-white border-transparent shadow-sm'
                          : 'bg-zinc-50 dark:bg-[#0b0716] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-[#2c204d] hover:bg-zinc-100 dark:hover:bg-purple-900/10'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-150 dark:border-[#2c204d]/40 flex gap-3">
              <button
                onClick={() => setShowGuessConfig(false)}
                className="flex-1 py-3 border border-zinc-200 dark:border-[#2c204d] hover:bg-zinc-50 dark:hover:bg-purple-900/10 text-zinc-700 dark:text-zinc-400 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={isGeneratingGuess}
                onClick={() => {
                  setShowGuessConfig(false);
                  handleGenerateGuessPaper();
                }}
                className={`flex-1 py-3 bg-[#5b21b6] hover:bg-purple-750 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md hover:shadow-purple-500/20 cursor-pointer ${isGeneratingGuess ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isGeneratingGuess ? 'Generating...' : 'Predict Paper'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GUESS PAPER REVIEW MODAL */}
      {guessPaperResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-10 bg-zinc-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full h-full max-w-4xl bg-white dark:bg-[#150d2c] border border-zinc-200 dark:border-[#2c204d] rounded-3xl p-6 md:p-10 shadow-2xl relative flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div className="space-y-1">
                <span className="px-3 py-1 rounded-lg border border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-black uppercase tracking-wider inline-block">
                  Generated Success
                </span>
                <h3 className="text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-wider">{guessPaperResult.title || 'AI Predicted Exam Paper'}</h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={downloadGuessPaper}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Download Markdown
                </button>
                <button 
                  onClick={() => setGuessPaperResult(null)}
                  className="p-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1a1133] dark:hover:bg-[#2c204d] text-zinc-600 dark:text-zinc-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-8 custom-scrollbar">
              {guessPaperResult.theoryQuestions && guessPaperResult.theoryQuestions.length > 0 && (
                <div className="space-y-6">
                  <h4 className="text-lg font-black text-zinc-800 dark:text-zinc-200 uppercase tracking-widest border-b border-zinc-200 dark:border-zinc-800 pb-2">Section A: Theory</h4>
                  {guessPaperResult.theoryQuestions.map((q, idx) => (
                    <div key={idx} className="p-5 bg-zinc-50 dark:bg-[#0b0716] border border-zinc-200 dark:border-[#2c204d] rounded-2xl">
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200 mb-4 text-sm leading-relaxed"><span className="text-purple-500 mr-2 font-black">Q{idx + 1}.</span>{q.questionText}</p>
                      <div className="space-y-3">
                        <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                          <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">Expected Points</p>
                          <ul className="list-disc list-inside space-y-1 text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                            {q.expectedPoints?.map((pt, i) => <li key={i}>{pt}</li>)}
                          </ul>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-100 dark:border-amber-900/30">
                          <p className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">Grading Rubric</p>
                          <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">{q.gradingRubric}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {guessPaperResult.objectiveQuestions && guessPaperResult.objectiveQuestions.length > 0 && (
                <div className="space-y-6">
                  <h4 className="text-lg font-black text-zinc-800 dark:text-zinc-200 uppercase tracking-widest border-b border-zinc-200 dark:border-zinc-800 pb-2">Section B: Objectives</h4>
                  {guessPaperResult.objectiveQuestions.map((q, idx) => (
                    <div key={idx} className="p-5 bg-zinc-50 dark:bg-[#0b0716] border border-zinc-200 dark:border-[#2c204d] rounded-2xl">
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200 mb-4 text-sm leading-relaxed"><span className="text-purple-500 mr-2 font-black">Q{idx + 1}.</span>{q.questionText}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                        {q.options?.map((opt, oIdx) => (
                          <div key={oIdx} className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                            <span className="text-zinc-400 mr-2">{String.fromCharCode(65 + oIdx)})</span>{opt}
                          </div>
                        ))}
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30">
                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-1">Correct Answer & Explanation</p>
                        <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1">{q.correctAnswer}</p>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">{q.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN LOADER FOR AI GENERATION */}
      {isGeneratingGuess && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-fadeIn">
          <div className="w-24 h-24 mb-6 relative">
            <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center text-purple-400 animate-pulse">
              <Brain className="w-8 h-8" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-2 text-center">Predicting Exam Questions</h2>
          <p className="text-sm font-semibold text-purple-300 text-center max-w-sm leading-relaxed">
            Analyzing your uploaded materials, mimicking the lecturer's patterns, and guessing the highest probability board questions...
          </p>
        </div>
      )}
    </div>
  );
};

export default ExamPractice;
