const prisma = require('../config/db');

const createWorkspace = async (userId, data) => {
  // Map frontend payload to Prisma schema
  const { studyHours, studyGoal, ...restData } = data;
  const dailyStudyMinutes = studyHours ? Math.round((studyHours * 60) / 7) : null;
  const studyMode = studyGoal || "balanced";

  return await prisma.examWorkspace.create({
    data: {
      userId,
      dailyStudyMinutes,
      studyMode,
      ...restData
    }
  });
};

const getWorkspaces = async (userId) => {
  return await prisma.examWorkspace.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      topics: true,
      materials: true,
    }
  });
};

const calculateReadinessScore = async (workspaceId) => {
  // 1. Fetch all quiz attempts for this workspace
  const attempts = await prisma.examQuizAttempt.findMany({
    where: { quiz: { workspaceId } }
  });

  // 2. Fetch all flashcards for this workspace to check mastery
  const flashcards = await prisma.examFlashcard.findMany({
    where: { workspaceId }
  });

  let score = 0;
  
  if (attempts.length === 0 && flashcards.length === 0) {
    return 0; // No data yet
  }

  // Basic analytic logic: 
  // - Quiz average contributes 70% to readiness
  // - Flashcard mastery (timesCorrect > 0) contributes 30%
  
  let quizAvg = 0;
  if (attempts.length > 0) {
    const totalScore = attempts.reduce((acc, curr) => acc + curr.score, 0);
    const totalMax = attempts.reduce((acc, curr) => acc + curr.maxScore, 0);
    quizAvg = totalMax > 0 ? (totalScore / totalMax) * 100 : 0;
  }

  let fcMastery = 0;
  if (flashcards.length > 0) {
    const mastered = flashcards.filter(fc => fc.timesCorrect > 0).length;
    fcMastery = (mastered / flashcards.length) * 100;
  }

  // Weighting
  if (attempts.length > 0 && flashcards.length > 0) {
    score = (quizAvg * 0.7) + (fcMastery * 0.3);
  } else if (attempts.length > 0) {
    score = quizAvg;
  } else {
    score = fcMastery;
  }

  const finalScore = Math.round(score);

  // Update workspace
  await prisma.examWorkspace.update({
    where: { id: workspaceId },
    data: { readinessScore: finalScore }
  });

  return finalScore;
};

const getWorkspaceById = async (userId, workspaceId) => {
  // First calculate dynamic score
  await calculateReadinessScore(workspaceId);

  const workspace = await prisma.examWorkspace.findFirst({
    where: { id: workspaceId, userId },
    include: {
      materials: true,
      topics: true,
      studyPlanItems: true,
      flashcardDecks: { include: { flashcards: true } },
      quizzes: true,
      topicMasteries: { include: { topic: true } }
    }
  });
  return workspace || null;
};

const deleteWorkspace = async (userId, workspaceId) => {
  return await prisma.examWorkspace.deleteMany({
    where: { id: workspaceId, userId }
  });
};

const addMaterial = async (userId, workspaceId, data) => {
  const workspace = await prisma.examWorkspace.findFirst({ where: { id: workspaceId } });
  if (!workspace) throw new Error('Workspace not found or unauthorized');

  return await prisma.examMaterial.create({
    data: { workspaceId, userId, ...data }
  });
};



const getWorkspaceOverview = async (userId, workspaceId) => {
  const readinessScore = await calculateReadinessScore(workspaceId);
  const workspace = await prisma.examWorkspace.findFirst({
    where: { id: workspaceId },
    include: {
      topicMasteries: { include: { topic: true } },
      studyPlanItems: true
    }
  });

  if (!workspace) throw new Error('Workspace not found');

  // Real quiz success rate from actual attempt data
  const quizAttempts = await prisma.examQuizAttempt.findMany({
    where: { workspaceId }
  });
  let quizSuccessRate = 0;
  if (quizAttempts.length > 0) {
    const totalScore = quizAttempts.reduce((a, c) => a + (c.score || 0), 0);
    const totalMax = quizAttempts.reduce((a, c) => a + (c.maxScore || c.totalQuestions || 1), 0);
    quizSuccessRate = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;
  }

  const weakAreas = workspace.topicMasteries
    .sort((a, b) => a.masteryScore - b.masteryScore)
    .slice(0, 2)
    .map(tm => tm.topic.name);

  const totalStudyMinutes = workspace.studyPlanItems
    .filter(i => i.status === 'done' || i.status === 'completed')
    .reduce((acc, curr) => acc + (curr.estimatedMinutes || 0), 0) || 0;

  return {
    readinessScore,
    totalStudyMinutes,
    quizSuccessRate,
    nextStudyTopic: weakAreas.length > 0 ? weakAreas[0] : 'General Review',
    weakAreas: weakAreas.length > 0 ? weakAreas : ['Not enough data yet'],
    aiFeedback: weakAreas.length > 0 
      ? `You're making progress. Focus on ${weakAreas[0]} to push your readiness score higher.`
      : "You're just getting started! Complete some practice quizzes to generate insights.",
    topicMasteries: workspace.topicMasteries
  };
};


const getWorkspacePlanner = async (userId, workspaceId) => {
  const items = await prisma.studyPlanItem.findMany({
    where: { workspaceId },
    include: { topic: true },
    orderBy: { scheduledFor: 'asc' }
  });

  const masteries = await prisma.topicMastery.findMany({
    where: { workspaceId },
    include: { topic: true },
    orderBy: { masteryScore: 'asc' }
  });

  let schedule = masteries.map((m, index) => {
    const isWeak = m.masteryScore < 50;
    const isMed = m.masteryScore >= 50 && m.masteryScore < 80;
    return {
      id: m.id,
      topicId: m.topicId,
      code: m.topic?.name?.substring(0, 6).toUpperCase() || `T${index}`,
      title: m.topic?.name || 'Unknown Topic',
      icon: isWeak ? 'AlertCircle' : isMed ? 'BookOpen' : 'CheckCircle',
      colorClass: isWeak ? 'rose' : isMed ? 'amber' : 'emerald',
      priorityClass: isWeak ? 'rose' : isMed ? 'amber' : 'emerald',
      date: 'Ongoing Review',
      priority: isWeak ? 'High Priority' : isMed ? 'Med Priority' : 'Low Priority',
      confidence: m.masteryScore || 0
    };
  });

  if (schedule.length === 0) {
    const topics = await prisma.topic.findMany({
      where: { workspaceId }
    });
    schedule = topics.map((t, index) => ({
      id: t.id,
      topicId: t.id,
      code: t.name?.substring(0, 6).toUpperCase() || `T${index}`,
      title: t.name,
      icon: 'BookOpen',
      colorClass: 'amber',
      priorityClass: 'amber',
      date: 'Pending Review',
      priority: 'Med Priority',
      confidence: 0
    }));
  }

  const today = new Date();
  const timelineItems = items.filter(i => {
    if (!i.scheduledFor) return true;
    const d = new Date(i.scheduledFor);
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  });

  const displayItems = timelineItems.length > 0 ? timelineItems : items.slice(0, 5);

  const timeline = displayItems.map(i => ({
    id: i.id + '_t',
    realId: i.id,
    time: i.scheduledFor ? new Date(i.scheduledFor).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Anytime',
    title: i.title,
    desc: i.description || 'Study task',
    status: i.status === 'pending' ? 'upcoming' : i.status,
    itemType: i.itemType,
    topicId: i.topicId
  }));

  return { schedule, timeline };
};

const getWorkspaceSubjects = async (userId) => {
  const workspaces = await prisma.examWorkspace.findMany({
    where: { userId },
    include: { flashcardDecks: { include: { flashcards: true } } },
    orderBy: { createdAt: 'desc' }
  });

  const list = workspaces.map(ws => {
    const totalFlashcards = ws.flashcardDecks.reduce((acc, deck) => acc + deck.flashcards.length, 0);
    const diffTime = ws.examDate ? Math.max(new Date(ws.examDate) - new Date(), 0) : 0;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return {
      id: ws.id,
      code: ws.courseCode || 'N/A',
      title: ws.courseTitle || ws.title,
      progress: ws.readinessScore,
      flashcards: totalFlashcards,
      deadline: ws.examDate ? `${diffDays} Days Left` : 'No date',
      lastStudied: 'Recently',
      icon: 'Book',
      status: diffDays < 14 ? 'critical' : 'normal'
    };
  });

  return { list };
};

const getWorkspacePractice = async (userId, workspaceId) => {
  const attempts = await prisma.examQuizAttempt.findMany({
    where: { workspaceId },
    orderBy: { startedAt: 'desc' },
    take: 10
  });

  const quizzes = await prisma.examQuiz.findMany({
    where: { workspaceId },
    include: { questions: true }
  });

  const recentScores = attempts.map(a => a.totalQuestions > 0 ? Math.round(((a.score||0) / a.totalQuestions) * 100) : 0);
  return { 
    recentScores: recentScores.length > 0 ? recentScores : [],
    quizzes 
  };
};

const getWorkspaceRevision = async (userId, workspaceId) => {
  // Defensive auto-recovery: If materials are stuck in processing/pending, re-queue them
  try {
    const stuckMaterials = await prisma.examMaterial.findMany({
      where: { workspaceId, processingStatus: { in: ['processing', 'pending'] } }
    });
    if (stuckMaterials.length > 0) {
      const { enqueueParseJob, enqueueExtractTopicsJob } = require('./examos.queue');
      for (const mat of stuckMaterials) {
        if (mat.extractedText) {
          await enqueueExtractTopicsJob(mat.id, false, null);
        } else {
          await enqueueParseJob(mat.id, false, null);
        }
      }
    }
  } catch (e) {
    console.error("Auto-recovery error:", e);
  }

  const flashcards = await prisma.examFlashcard.findMany({
    where: { workspaceId }
  });

  const decks = await prisma.flashcardDeck.findMany({
    where: { workspaceId },
    include: { flashcards: true }
  });

  const studyPlanItems = await prisma.studyPlanItem.findMany({
    where: { workspaceId },
    orderBy: { scheduledFor: 'asc' }
  });

  const easy = flashcards.filter(f => f.difficulty === 'easy').length;
  const medium = flashcards.filter(f => f.difficulty === 'medium').length;
  const hard = flashcards.filter(f => f.difficulty === 'hard').length;

  const formattedDecks = decks.map(d => ({
    id: d.id,
    title: d.title,
    cards: d.flashcards.length,
    mastery: d.flashcards.length > 0 ? Math.round((d.flashcards.filter(f => f.timesCorrect > 0).length / d.flashcards.length) * 100) : 0,
    icon: 'Database'
  }));

  const queue = await prisma.topic.findMany({
    where: { workspaceId },
    orderBy: { priorityScore: 'desc' },
    take: 4
  }).then(topics => topics.map(t => ({
    id: t.id,
    category: 'REVISION',
    title: t.name,
    snippet: t.description || 'Topic requires revision',
    saved: 'Active Queue'
  })));

  const topTopic = await prisma.topic.findFirst({
    where: { workspaceId },
    orderBy: { priorityScore: 'desc' }
  });

  const aiNote = await prisma.studentNote.findFirst({
    where: { courseId: workspaceId, noteType: 'ai_summary' },
    orderBy: { createdAt: 'desc' }
  });

  const dailyReadings = studyPlanItems.map((item, idx) => {
    const dateStr = item.scheduledFor ? new Date(item.scheduledFor).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : `Day ${idx + 1}`;
    return {
      id: item.id,
      day: dateStr,
      title: item.title,
      description: item.description || 'Focus reading and key concept review.',
      estimatedMinutes: item.estimatedMinutes || 25,
      status: item.status || 'pending',
      topicId: item.topicId
    };
  });

  const reviewedCards = easy + medium + hard;
  const unseenCards = flashcards.length - reviewedCards;
  const progressPct = flashcards.length > 0 ? Math.round((reviewedCards / flashcards.length) * 100) : 0;
  
  let srsMessage = `${flashcards.length} cards total. Keep practicing!`;
  if (flashcards.length === 0) {
    srsMessage = "No flashcards generated yet. Please upload material.";
  } else if (reviewedCards === 0) {
    srsMessage = `You have ${unseenCards} unseen cards. Start your first session!`;
  } else {
    srsMessage = `${reviewedCards}/${flashcards.length} cards reviewed.`;
  }

  const aiSummaryDesc = aiNote 
    ? (aiNote.content.length > 120 ? aiNote.content.substring(0, 120) + "..." : aiNote.content)
    : (topTopic ? `Focus Area: ${topTopic.name}. ${topTopic.description || 'Review this topic to improve mastery.'}` : 'No AI Summary generated yet. Upload materials to begin.');

  return {
    spacedRepetition: {
      courseCode: 'REVISION',
      title: 'Spaced Repetition',
      subtitle: reviewedCards === 0 ? 'Ready to start' : 'Based on your recent performance',
      progress: progressPct,
      updated: 'Live',
      easy,
      medium,
      hard,
      message: srsMessage
    },
    aiSummary: {
      courseCode: 'AI',
      title: 'AI Revision Summary',
      description: aiSummaryDesc,
      readTime: '2 min read',
      mastery: 'Pending'
    },
    queue,
    decks: formattedDecks,
    flashcards,
    dailyReadings
  };
};

const getWorkspaceAnalytics = async (userId, workspaceId) => {
  const attempts = await prisma.examQuizAttempt.findMany({
    where: { workspaceId },
    include: { answers: true }
  });

  let cardsReviewed = 0;
  let accurateKnown = 0;
  let carelessErrors = 0;

  for (const a of attempts) {
    cardsReviewed += a.answers.length;
    accurateKnown += a.answers.filter(ans => ans.isCorrect && (ans.confidenceRating || 3) >= 4).length;
    carelessErrors += a.answers.filter(ans => !ans.isCorrect && (ans.confidenceRating || 3) >= 4).length;
  }

  const luckyGuesses = Math.max(0, cardsReviewed - accurateKnown - carelessErrors);

  return {
    cardsReviewed,
    confidenceCalibration: {
      accurateKnown: cardsReviewed > 0 ? Math.round((accurateKnown / cardsReviewed) * 100) : 0,
      luckyGuesses: cardsReviewed > 0 ? Math.round((luckyGuesses / cardsReviewed) * 100) : 0,
      carelessErrors: cardsReviewed > 0 ? Math.round((carelessErrors / cardsReviewed) * 100) : 0
    }
  };
};

const getAiSummary = async (userId, workspaceId) => {
  return await prisma.studentNote.findFirst({
    where: {
      userId,
      courseId: workspaceId,
      noteType: 'ai_summary'
    }
  });
};

const generateWorkspaceSummary = async (userId, workspaceId, force = false) => {
  const workspace = await prisma.examWorkspace.findUnique({
    where: { id: workspaceId },
    include: {
      topics: true,
      materials: true
    }
  });

  if (!workspace) throw new Error("Workspace not found");

  const existingNote = await prisma.studentNote.findFirst({
    where: {
      userId,
      courseId: workspaceId,
      noteType: 'ai_summary'
    }
  });

  // 24-hour cooldown logic
  if (existingNote && !force) {
    const hoursSinceUpdate = (new Date() - new Date(existingNote.updatedAt)) / (1000 * 60 * 60);
    if (hoursSinceUpdate < 24) {
      return existingNote; // Return cached summary without hitting AI API
    }
  }

  const materialTexts = workspace.materials
    .filter(m => m.extractedText)
    .map(m => m.extractedText)
    .join("\n\n");

  if (!materialTexts && workspace.topics.length === 0) {
    throw new Error("No study materials or topics found. Please upload materials first.");
  }

  const topicsForAi = workspace.topics.map(t => ({ name: t.name }));

  const bluesMindsService = require('./bluesMindsService');
  const learningTopicsData = await bluesMindsService.generateLearningTopics(
    materialTexts.substring(0, 12000),
    topicsForAi
  );

  if (!learningTopicsData || !learningTopicsData.topics || learningTopicsData.topics.length === 0) {
    throw new Error("Failed to generate conceptual summary topics from AI.");
  }

  let noteTextMarkdown = `# AI Revision Summary: ${workspace.courseTitle || workspace.title}\n\n`;
  noteTextMarkdown += `*Synthesized on ${new Date().toLocaleDateString()} from your uploaded materials.*\n\n---\n\n`;

  for (const t of learningTopicsData.topics) {
    noteTextMarkdown += `## 📚 ${t.title}\n\n`;
    noteTextMarkdown += `### 👶 Simple Explanation\n> ${t.simpleExplanation}\n\n`;
    noteTextMarkdown += `### 🎓 Academic Breakdown\n${t.academicExplanation}\n\n`;
    noteTextMarkdown += `### 🎯 Exam Focus & Key Concepts\n${t.examFocus}\n\n`;
    noteTextMarkdown += `### 💡 Example Scenario\n\`\`\`\n${t.examples}\n\`\`\`\n\n`;
    if (t.commonMistakes) {
      noteTextMarkdown += `### ⚠️ Common Pitfalls\n* ${t.commonMistakes}\n\n`;
    }
    if (t.realWorldContext) {
      noteTextMarkdown += `### 🌍 Real World Context\n${t.realWorldContext}\n\n`;
    }
    noteTextMarkdown += `---\n\n`;
  }

  let note;
  if (existingNote) {
    note = await prisma.studentNote.update({
      where: { id: existingNote.id },
      data: {
        noteText: noteTextMarkdown
      }
    });
  } else {
    note = await prisma.studentNote.create({
      data: {
        userId,
        courseId: workspaceId,
        noteText: noteTextMarkdown,
        noteType: 'ai_summary'
      }
    });
  }

  return note;
};

module.exports = {
  createWorkspace,
  getWorkspaces,
  getWorkspaceById,
  deleteWorkspace,
  addMaterial,
  calculateReadinessScore,
  getWorkspaceOverview,
  getWorkspacePlanner,
  getWorkspaceSubjects,
  getWorkspacePractice,
  getWorkspaceRevision,
  getWorkspaceAnalytics,
  getAiSummary,
  generateWorkspaceSummary
};


