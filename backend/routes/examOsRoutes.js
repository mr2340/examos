const express = require('express');
const router = express.Router();
const examOsService = require('../services/examOsService');
const { protect } = require('../middleware/authMiddleware'); // Standard Prisma auth middleware
const rateLimit = require('express-rate-limit');
const { z } = require('zod');

// Zod Validation Schemas
const dynamicPracticeSchema = z.object({
  topicName: z.string().min(1, "Topic name is required"),
  count: z.number().int().min(1).max(25, "Maximum 25 questions allowed").default(10)
});

const guessPaperSchema = z.object({
  mode: z.enum(["easy", "normal", "hard", "cram"]).default("normal"),
  count: z.number().int().min(1).max(25, "Maximum 25 questions allowed").default(10)
});

// Strict rate limiter for AI Generation endpoints to prevent abuse
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 15, // limit each IP to 15 AI requests per hour
  message: { success: false, error: 'AI quota exceeded. Please try again in an hour.' }
});

const NodeCache = require('node-cache');
const examCache = new NodeCache({ stdTTL: 60 }); // 60 seconds TTL

// Middleware to cache heavy GET requests for 60 seconds
const cacheGetRequest = (req, res, next) => {
  if (req.method !== 'GET') return next();
  const key = `examos_${req.user.id}_${req.originalUrl}`;
  const cachedResponse = examCache.get(key);
  
  if (cachedResponse) {
    return res.json(cachedResponse);
  } else {
    const originalJson = res.json;
    res.json = (body) => {
      // Only cache successful 200 responses
      if (res.statusCode === 200 && (body.success === undefined || body.success === true)) {
        examCache.set(key, body);
      }
      originalJson.call(res, body);
    };
    next();
  }
};

// All ExamOS routes require a valid logged-in user
router.use(protect);

const upload = require('../middleware/upload');
const axios = require('axios'); // For fetching Cloudinary URLs
const path = require('path');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const { enqueueParseJob, enqueueExtractTopicsJob } = require('../services/examos.queue');
const examAiPipeline = require('../services/examAiPipeline');
const prisma = require('../config/db');

router.post('/workspaces', async (req, res) => {
  try {
    const userId = req.user.id;
    const workspace = await examOsService.createWorkspace(userId, req.body);
    res.status(201).json({ success: true, data: workspace });
  } catch (error) {
    console.error('Error creating workspace:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces', async (req, res) => {
  try {
    const userId = req.user.id;
    const workspaces = await examOsService.getWorkspaces(userId);
    res.json({ success: true, data: workspaces });
  } catch (error) {
    console.error('Error fetching workspaces:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const workspace = await examOsService.getWorkspaceById(userId, req.params.id);
    if (!workspace) {
      return res.status(404).json({ success: false, error: 'Workspace not found' });
    }
    res.json({ success: true, data: workspace });
  } catch (error) {
    console.error('Error fetching workspace:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces/:id/overview', cacheGetRequest, async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await examOsService.getWorkspaceOverview(userId, req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces/:id/planner', cacheGetRequest, async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await examOsService.getWorkspacePlanner(userId, req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/planner/generate', aiLimiter, async (req, res) => {
  try {
    const workspaceId = req.params.id;
    const { isCramMode } = req.body || {};
    const result = await examAiPipeline.generateStudyPlan(workspaceId, isCramMode);
    
    const userId = req.user.id;
    const data = await examOsService.getWorkspacePlanner(userId, workspaceId);
    res.json({ success: true, data, queued: result?.queued || false });
  } catch (error) {
    console.error('Error generating AI study plan:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/planner', async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    
    await prisma.studyPlanItem.create({
      data: {
        workspaceId: req.params.id,
        title: title || "New Task",
        description: description || "Study session",
        itemType: 'summary',
        status: 'pending',
        priority: priority || 'normal',
        scheduledFor: new Date()
      }
    });
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/workspaces/:id/planner/:itemId', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await prisma.studyPlanItem.update({
      where: { id: req.params.itemId },
      data: { status }
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error("Failed to update study plan item:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces/:id/subjects', cacheGetRequest, async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await examOsService.getWorkspaceSubjects(userId);
    res.json(data);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces/:id/practice', cacheGetRequest, async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await examOsService.getWorkspacePractice(userId, req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/practice/generate-dynamic', aiLimiter, async (req, res) => {
  try {
    const parsedParams = dynamicPracticeSchema.safeParse(req.body);
    if (!parsedParams.success) {
      return res.status(400).json({ success: false, error: parsedParams.error.errors[0].message });
    }
    const { topicName, count } = parsedParams.data;
    const workspaceId = req.params.id;

    // Validate that topicName belongs to this workspace
    const topicExists = await prisma.topic.findFirst({
      where: {
        workspaceId: workspaceId,
        name: { equals: topicName } // basic exact match validation, could use contains or lowercase mapping
      }
    });

    if (!topicExists && topicName !== 'the overall syllabus material') {
       return res.status(403).json({ success: false, error: 'Topic not found in this workspace' });
    }

    const bluesMindsService = require('../services/bluesMindsService');
    const contextStr = `Generate ${count} practice questions specifically focused on ${topicName}. Ensure questions are highly relevant.`;
    const quizData = await bluesMindsService.generateQuiz({ topic: topicName, context: contextStr }, "DYNAMIC");
    res.json({ success: true, questions: quizData?.questions || [] });
  } catch (error) {
    console.error("Failed to generate dynamic questions:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/practice/generate-guess-paper', aiLimiter, async (req, res) => {
  try {
    const parsedParams = guessPaperSchema.safeParse(req.body);
    if (!parsedParams.success) {
      return res.status(400).json({ success: false, error: parsedParams.error.errors[0].message });
    }
    
    const workspaceId = req.params.id;
    const { mode, count } = parsedParams.data;
    
    // Fetch workspace materials
    const workspace = await prisma.examWorkspace.findUnique({
      where: { id: workspaceId },
      include: { materials: true }
    });
    
    const materialText = (workspace?.materials || [])
      .filter(m => m.extractedText)
      .map(m => m.extractedText)
      .join("\n\n");
      
    if (!materialText) {
      return res.status(400).json({ success: false, error: "No materials found to generate from." });
    }

    const bluesMindsService = require('../services/bluesMindsService');
    const guessPaper = await bluesMindsService.generateExamGuessPaper(materialText, { mode, count });
    
    if (!guessPaper) {
      throw new Error("Failed to generate guess paper.");
    }
    
    res.json({ success: true, guessPaper });
  } catch (error) {
    console.error("Failed to generate guess paper:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/practice/attempt', async (req, res) => {
  try {
    const userId = req.user.id;
    const workspaceId = req.params.id;
    const { quizId, score, totalQuestions, answers } = req.body;
    
    // Create attempt
    const attempt = await prisma.examQuizAttempt.create({
      data: {
        workspaceId,
        quizId,
        userId,
        score,
        totalQuestions,
        answers: {
          create: answers.map(ans => ({
            quizQuestionId: ans.questionId || ans.quizQuestionId,
            userAnswer: ans.userAnswer,
            isCorrect: ans.isCorrect,
            confidenceRating: typeof ans.confidenceRating === 'number' ? ans.confidenceRating : 3
          }))
        }
      }
    });
    
    res.json({ success: true, attempt });
  } catch (error) {
    console.error("Failed to submit practice attempt:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces/:id/revision', cacheGetRequest, async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await examOsService.getWorkspaceRevision(userId, req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces/:id/ai-summary', async (req, res) => {
  try {
    const userId = req.user.id;
    const summary = await examOsService.getAiSummary(userId, req.params.id);
    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/ai-summary/generate', aiLimiter, async (req, res) => {
  try {
    const userId = req.user.id;
    const { force } = req.body || {};
    const summary = await examOsService.generateWorkspaceSummary(userId, req.params.id, force);
    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/ai-summary/analogy', aiLimiter, async (req, res) => {
  try {
    const { topicName, conceptText } = req.body;
    const bluesMindsService = require('../services/bluesMindsService');
    const analogy = await bluesMindsService.generateAnalogy(topicName, conceptText);
    res.json({ success: true, analogy });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/flashcards/:flashcardId/review', async (req, res) => {
  try {
    const { difficulty, isCorrect } = req.body;
    const { flashcardId } = req.params;
    
    const updated = await prisma.examFlashcard.update({
      where: { id: flashcardId },
      data: {
        difficulty: difficulty,
        timesSeen: { increment: 1 },
        timesCorrect: isCorrect ? { increment: 1 } : undefined,
        nextReviewAt: new Date(Date.now() + (difficulty === 'easy' ? 7 : difficulty === 'medium' ? 3 : 1) * 24 * 60 * 60 * 1000)
      }
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error("Failed to review flashcard:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/topics/:topicId/review', async (req, res) => {
  try {
    const userId = req.user.id;
    const { topicId, id: workspaceId } = req.params;
    
    // Decrement priorityScore so it drops in queue importance
    await prisma.topic.update({
      where: { id: topicId },
      data: {
        priorityScore: { decrement: 1 },
        difficultyScore: { decrement: 1 }
      }
    });

    const topicMastery = await prisma.topicMastery.upsert({
      where: {
        workspaceId_topicId: {
          workspaceId,
          topicId
        }
      },
      update: {
        revisionCount: { increment: 1 },
        lastStudiedAt: new Date(),
        masteryScore: { increment: 10 }
      },
      create: {
        workspaceId,
        topicId,
        userId,
        revisionCount: 1,
        lastStudiedAt: new Date(),
        masteryScore: 10
      }
    });
    
    res.json({ success: true, topicMastery });
  } catch (error) {
    console.error("Failed to review topic:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workspaces/:id/analytics', cacheGetRequest, async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await examOsService.getWorkspaceAnalytics(userId, req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workspaces/:id/materials', upload.single('file'), async (req, res) => {
  try {
    const userId = req.user.id;
    const workspaceId = req.params.id;
    const { title, isCramMode } = req.body;
    
    // Text Paste Handling
    if (req.body.pastedText) {
      const material = await examOsService.addMaterial(userId, workspaceId, {
        title: title || 'Pasted Note',
        sourceType: 'lecture_note',
        fileUrl: '', // No file URL for pasted text
        mimeType: 'text/plain',
        extractedText: req.body.pastedText,
        pageCount: 1,
        processingStatus: 'processing'
      });

      enqueueExtractTopicsJob(material.id, isCramMode === 'true' || isCramMode === true, userId);

      return res.status(202).json({ success: true, data: material });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file or text provided' });
    }

    // We just create the material record with the fileUrl. Parsing will happen in the background.
    const material = await examOsService.addMaterial(userId, workspaceId, {
      title: title || req.file.originalname,
      sourceType: 'lecture_note',
      fileUrl: req.file.path, // Uses Cloudinary URL or local path
      mimeType: req.file.mimetype,
      extractedText: null, // Will be populated by the worker
      pageCount: null,     // Will be populated by the worker
      processingStatus: 'pending' // Set to pending to start Parse job
    });

    // Trigger AI Parse Job asynchronously
    enqueueParseJob(material.id, isCramMode === 'true' || isCramMode === true, userId);

    res.status(202).json({ success: true, data: material });
  } catch (error) {
    console.error('Error uploading material:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/workspaces/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    await examOsService.deleteWorkspace(userId, req.params.id);
    res.json({ success: true, message: 'Workspace deleted' });
  } catch (error) {
    console.error('Error deleting workspace:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- SRS Flashcard Review ---
router.post('/workspaces/:id/flashcards/:flashcardId/review', async (req, res) => {
  try {
    const { flashcardId } = req.params;
    const { isCorrect } = req.body;

    const flashcard = await prisma.examFlashcard.findUnique({
      where: { id: flashcardId }
    });

    if (!flashcard) {
      return res.status(404).json({ success: false, error: 'Flashcard not found' });
    }

    let newTimesSeen = flashcard.timesSeen + 1;
    let newTimesCorrect = isCorrect ? flashcard.timesCorrect + 1 : 0;
    
    // Leitner-style spacing: if correct, interval squares. If wrong, resets to 1 day.
    // Interval in days = max(1, newTimesCorrect^2)
    const intervalDays = isCorrect ? Math.max(1, newTimesCorrect * newTimesCorrect) : 1;
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + intervalDays);

    const updatedCard = await prisma.examFlashcard.update({
      where: { id: flashcardId },
      data: {
        timesSeen: newTimesSeen,
        timesCorrect: newTimesCorrect,
        nextReviewAt: nextReview
      }
    });

    // We can also trigger a background task to recalculate the workspace readiness score
    examOsService.calculateReadinessScore(flashcard.workspaceId).catch(console.error);

    res.json({ success: true, data: updatedCard });
  } catch (error) {
    console.error('Error updating flashcard review:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- Study Plan Task Status Update ---
router.patch('/workspaces/:id/planner/tasks/:taskId', async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;
    const validStatuses = ['pending', 'in_progress', 'completed', 'done', 'skipped'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }
    const updated = await prisma.studyPlanItem.update({
      where: { id: taskId },
      data: { status }
    });
    // Recalculate readiness asynchronously
    examOsService.calculateReadinessScore(req.params.id).catch(console.error);
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating task status:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- Boost Subject (re-queue AI for a workspace) ---
router.post('/workspaces/:id/boost', async (req, res) => {
  try {
    const workspaceId = req.params.id;
    const userId = req.user.id;
    // Find any processed materials and re-run the pipeline for fresh content
    const materials = await prisma.examMaterial.findMany({
      where: { workspaceId, processingStatus: 'ready', extractedText: { not: null } },
      take: 3,
      orderBy: { createdAt: 'desc' }
    });
    if (materials.length === 0) {
      return res.status(404).json({ success: false, error: 'No processed materials found to boost from.' });
    }
    const { enqueueExamJob } = require('../services/examos.queue');
    for (const mat of materials) {
      await enqueueExamJob(mat.id, true, userId); // isCramMode=true for boost
    }
    res.json({ success: true, message: `Boost queued for ${materials.length} material(s).` });
  } catch (error) {
    console.error('Error boosting workspace:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- Material Status Polling ---
router.get('/workspaces/:id/materials/status', async (req, res) => {
  try {
    const materials = await prisma.examMaterial.findMany({
      where: { workspaceId: req.params.id },
      select: { id: true, title: true, processingStatus: true, createdAt: true }
    });
    res.json({ success: true, data: materials });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


module.exports = router;
