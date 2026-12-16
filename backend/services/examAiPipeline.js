const prisma = require('../config/db');
const bluesMindsService = require('./bluesMindsService');
const { notifyUser } = require('../utils/socketManager');

const axios = require('axios');
const { RecursiveCharacterTextSplitter } = require("langchain/text_splitter");
const { Pinecone } = require('@pinecone-database/pinecone');

// Init Pinecone
let pcIndex = null;
try {
  const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY || 'default' });
  pcIndex = pc.Index(process.env.PINECONE_INDEX || 'examos');
} catch (e) {
  console.warn('Pinecone DB initialization failed or not configured:', e.message);
}

const processMaterialChunks = async (materialId, workspaceId, text) => {
  if (!text) return 0;
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1500,
    chunkOverlap: 200,
  });
  
  const docs = await splitter.createDocuments([text]);
  const chunks = docs.map(d => d.pageContent);
  const chunkRecords = [];
  const pineconeVectors = [];
  
  for (let idx = 0; idx < chunks.length; idx++) {
    const content = chunks[idx];
    const embedding = await bluesMindsService.generateEmbedding(content);
    const chunkId = `${workspaceId}-${materialId}-${idx}`;
    
    chunkRecords.push({
      materialId,
      workspaceId,
      chunkIndex: idx,
      content,
      tokenEstimate: Math.round(content.length / 4),
      embedding: embedding ? JSON.stringify(embedding) : null,
      embeddingStatus: embedding ? 'ready' : 'failed'
    });

    if (embedding && pcIndex) {
      pineconeVectors.push({
        id: chunkId,
        values: embedding,
        metadata: {
          workspaceId,
          materialId,
          content
        }
      });
    }
  }
  
  if (chunkRecords.length > 0) {
    await prisma.materialChunk.createMany({
      data: chunkRecords
    });
  }

  if (pineconeVectors.length > 0 && pcIndex) {
    try {
      await pcIndex.upsert(pineconeVectors);
    } catch (e) {
      console.error('Failed to upsert vectors to Pinecone:', e.message);
    }
  }
  
  return chunkRecords.length;
};

const extractTopicsFromText = async (text) => {
  console.log('Calling Bluesminds AI Topic Extraction...');
  try {
    const knowledgeMap = await bluesMindsService.generateKnowledgeMap(text);
    if (!knowledgeMap || !knowledgeMap.detectedTopics) {
       return [];
    }
    return knowledgeMap.detectedTopics.map(t => ({
      name: t.name,
      description: `Automatically extracted concept regarding ${t.name}`,
      difficultyScore: t.confidence < 0.5 ? 8 : 4,
      confidence: t.confidence
    }));
  } catch(error) {
    console.error('Error in topic extraction:', error);
    throw error;
  }
};

const getRelevantContext = async (workspaceId, topicName) => {
  const topicEmbedding = await bluesMindsService.generateEmbedding(topicName);
  
  if (topicEmbedding && pcIndex) {
    try {
      const queryResponse = await pcIndex.query({
        vector: topicEmbedding,
        topK: 3,
        filter: { workspaceId: { $eq: workspaceId } },
        includeMetadata: true
      });
      
      if (queryResponse.matches && queryResponse.matches.length > 0) {
        return queryResponse.matches.map(m => m.metadata.content).join('\n\n');
      }
    } catch (e) {
      console.error('Pinecone search failed, falling back to basic search:', e.message);
    }
  }

  // Fallback if Pinecone is not configured or fails
  const chunks = await prisma.materialChunk.findMany({
    where: { workspaceId }
  });
  if (!chunks || chunks.length === 0) return "";
  
  const scoredChunks = chunks.map(chunk => {
    let score = 0;
    const keywords = topicName.toLowerCase().split(' ').filter(w => w.length > 3);
    const contentLower = chunk.content.toLowerCase();
    if (contentLower.includes(topicName.toLowerCase())) score += 10;
    keywords.forEach(kw => {
      if (contentLower.includes(kw)) score += 2;
    });
    return { ...chunk, score };
  });
  
  scoredChunks.sort((a, b) => b.score - a.score);
  const topChunks = scoredChunks.slice(0, 3);
  return topChunks.map(c => c.content).join('\n\n');
};

const handleParseMaterial = async (materialId, isCramMode, userId) => {
  const material = await prisma.examMaterial.findUnique({ where: { id: materialId } });
  if (!material || material.extractedText) return; // already parsed

  try {
    let extractedText = null;
    let pageCount = null;
    let dataBuffer;

    if (material.fileUrl) {
      if (material.fileUrl.startsWith('http')) {
        const response = await axios.get(material.fileUrl, { responseType: 'arraybuffer' });
        dataBuffer = Buffer.from(response.data, 'binary');
      } else {
        const fs = require('fs');
        dataBuffer = fs.readFileSync(material.fileUrl);
      }

      if (material.mimeType === 'application/pdf') {
        const pdfParse = require('pdf-parse');
        const pdfData = await pdfParse(dataBuffer);
        extractedText = pdfData.text;
        pageCount = pdfData.numpages;
      } else if (material.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || material.fileUrl.endsWith('.docx')) {
        const mammoth = require('mammoth');
        const result = await mammoth.extractRawText({ buffer: dataBuffer });
        extractedText = result.value;
      } else if (material.mimeType.startsWith('image/')) {
        const { extractTextFromImage } = require('./geminiVision');
        extractedText = await extractTextFromImage(dataBuffer, material.mimeType);
        pageCount = 1;
      } else if (material.mimeType.startsWith('text/')) {
        extractedText = dataBuffer.toString('utf-8');
      }
    }

    if (!extractedText) throw new Error("Failed to extract text");

    await prisma.examMaterial.update({
      where: { id: materialId },
      data: { extractedText, pageCount, processingStatus: 'processing' }
    });

    const { enqueueExtractTopicsJob } = require('./examos.queue');
    enqueueExtractTopicsJob(materialId, isCramMode, userId);
  } catch (error) {
    console.error('Parse error:', error);
    await prisma.examMaterial.update({ where: { id: materialId }, data: { processingStatus: 'failed' } });
    if (userId) {
      const { notifyUser } = require('../utils/socketManager');
      notifyUser(userId, 'pipeline_progress', {
        materialId,
        status: 'failed',
        message: `Failed to parse document: ${error.message}`
      });
    }
  }
};

const handleExtractTopics = async (materialId, isCramMode, userId) => {
  const material = await prisma.examMaterial.findUnique({ where: { id: materialId } });
  if (!material || !material.extractedText) return;

  try {
    await processMaterialChunks(material.id, material.workspaceId, material.extractedText);

    // Extract ALL topics using first 50k chars
    let topics = await extractTopicsFromText(material.extractedText.slice(0, 50000));
    
    const { enqueueGenerateAssetsJob } = require('./examos.queue');

    const maxAssetTopics = isCramMode ? topics.length : 5;
    let topicIndex = 0;

    for (const t of topics) {
      const newTopic = await prisma.topic.create({
        data: {
          workspaceId: material.workspaceId,
          name: t.name,
          description: t.description,
          difficultyScore: t.difficultyScore,
          sourceConfidence: 0.95
        }
      });

      await prisma.topicMaterialLink.create({
        data: { topicId: newTopic.id, materialId: material.id, relevanceScore: 0.8 }
      });

      if (topicIndex < maxAssetTopics) {
        enqueueGenerateAssetsJob(newTopic.id, material.id, isCramMode, userId);
      }
      topicIndex++;
    }

    await prisma.examMaterial.update({
      where: { id: material.id },
      data: { processingStatus: 'ready' }
    });

    // Auto-Orchestration: Generate Study Plan and AI Summary instantly
    try {
      await generateStudyPlan(material.workspaceId, isCramMode);
      if (userId) {
        const examOsService = require('./examOsService');
        await examOsService.generateWorkspaceSummary(userId, material.workspaceId, true);
      }
    } catch (orchestrationError) {
      console.error('Auto-orchestration error:', orchestrationError);
    }

    if (userId) {
      notifyUser(userId, 'pipeline_progress', {
        materialId: material.id,
        status: 'ready',
        message: `✅ Topic extraction complete! Auto-generated study plan. Generating flashcards and quizzes in the background.`
      });
    }
  } catch (error) {
    console.error('Topic extraction error:', error);
    await prisma.examMaterial.update({ where: { id: materialId }, data: { processingStatus: 'failed' } });
    if (userId) {
      const { notifyUser } = require('../utils/socketManager');
      notifyUser(userId, 'pipeline_progress', {
        materialId,
        status: 'failed',
        message: `Failed to extract topics: ${error.message}`
      });
    }
  }
};

const handleGenerateAssets = async (topicId, materialId, isCramMode, userId) => {
  try {
    const topic = await prisma.topic.findUnique({ where: { id: topicId } });
    const material = await prisma.examMaterial.findUnique({ where: { id: materialId } });
    if (!topic || !material) return;

    // RAG: Fetch relevant context for this topic instead of full 50,000 chars!
    const context = await getRelevantContext(material.workspaceId, topic.name);

    // Flashcard Deck
    const deck = await prisma.flashcardDeck.create({
      data: {
        workspaceId: material.workspaceId,
        topicId: topic.id,
        title: `${topic.name} Flashcards`,
        createdBy: 'ai'
      }
    });

    const fcData = await bluesMindsService.generateFlashcards({ 
      topic: topic.name, 
      context: context // RAG context (~6,000 chars) instead of 50,000
    });
    
    if (fcData && fcData.flashcards && fcData.flashcards.length > 0) {
       const flashcardsToInsert = fcData.flashcards.slice(0, 20).map(fc => ({
         deckId: deck.id,
         workspaceId: material.workspaceId,
         topicId: topic.id,
         front: fc.front,
         back: fc.back,
         difficulty: 'medium'
       }));
       await prisma.examFlashcard.createMany({ data: flashcardsToInsert });
    }

    // Quick Quiz
    const quizData = await bluesMindsService.generateQuiz({
      topic: topic.name,
      context: context
    }, "NORMAL");
    
    if (quizData && quizData.questions && quizData.questions.length > 0) {
       const cappedQuestions = quizData.questions.slice(0, 10);
       const quiz = await prisma.examQuiz.create({
         data: {
           workspaceId: material.workspaceId,
           topicId: topic.id,
           title: quizData.title || `${topic.name} Mini Quiz`,
           quizType: 'quick',
           sourceMode: 'ai_generated',
           questionCount: cappedQuestions.length
         }
       });

       for (const q of cappedQuestions) {
         await prisma.examQuizQuestion.create({
           data: {
             quizId: quiz.id,
             topicId: topic.id,
             questionType: 'mcq',
             prompt: q.questionText,
             optionsJson: JSON.stringify(q.options),
             correctAnswer: q.correctAnswer,
             explanation: q.explanation || ''
           }
         });
       }
    }

    // Recalculate Readiness Score
    const attempts = await prisma.examQuizAttempt.findMany({ where: { quiz: { workspaceId: material.workspaceId } } });
    const flashcards = await prisma.examFlashcard.findMany({ where: { workspaceId: material.workspaceId } });
    let score = 0;
    if (attempts.length > 0 || flashcards.length > 0) {
      const quizAvg = attempts.length > 0
        ? (attempts.reduce((a, c) => a + c.score, 0) / attempts.reduce((a, c) => a + (c.maxScore || c.totalQuestions || 1), 0)) * 100
        : 0;
      const fcMastery = flashcards.length > 0
        ? (flashcards.filter(fc => fc.timesCorrect > 0).length / flashcards.length) * 100
        : 0;
      score = attempts.length > 0 && flashcards.length > 0
        ? Math.round(quizAvg * 0.7 + fcMastery * 0.3)
        : Math.round(attempts.length > 0 ? quizAvg : fcMastery);
    }
    await prisma.examWorkspace.update({
      where: { id: material.workspaceId },
      data: { readinessScore: score }
    });

  } catch (error) {
    console.error(`Failed to generate assets for topic ${topicId}`, error);
  }
};

const generateStudyPlan = async (workspaceId) => {
  console.log(`Generating study plan for workspace ${workspaceId}`);
  
  const workspace = await prisma.examWorkspace.findUnique({
    where: { id: workspaceId },
    include: { topics: true }
  });
  
  if (!workspace || workspace.topics.length === 0) {
    console.log("No topics found for study plan generation");
    if (workspace) {
      // Auto-recover: if there is a parsed material, trigger extraction!
      const material = await prisma.examMaterial.findFirst({
        where: { workspaceId, extractedText: { not: null } }
      });
      
      if (material) {
        const { enqueueExtractTopicsJob } = require('./examos.queue');
        enqueueExtractTopicsJob(material.id, false, workspace.userId);
        console.log(`Auto-queued AI topic extraction for material ${material.id} since topics were missing.`);
        
        if (workspace.userId) {
          try {
            const { notifyUser } = require('../utils/socketManager');
            notifyUser(workspace.userId, 'pipeline_progress', {
              materialId: material.id,
              status: 'processing',
              message: 'Extracting missing topics from your uploaded material...'
            });
          } catch(e) {}
        }
        return { queued: true };
      }
    }
    return { queued: false };
  }
  
  const now = new Date();
  await prisma.studyPlanItem.deleteMany({
    where: { workspaceId, status: 'pending' }
  });
  
  try {
    const knowledgeMapData = {
      detectedTopics: workspace.topics.map(t => ({ name: t.name, difficulty: t.difficultyScore })),
      courseComplexity: workspace.studyMode || "balanced",
      readinessScore: workspace.readinessScore || 0
    };
    
    console.log("Calling BluesMinds AI Study Planner...");
    const plan = await bluesMindsService.generateStudyPlan(knowledgeMapData, workspace.examDate);
    
    if (!plan || !plan.roadmap) {
      throw new Error("Invalid roadmap generated");
    }
    
    const roadmap = plan.roadmap;
    
    // Sort stages by order
    roadmap.sort((a, b) => a.order - b.order);
    
    let daysOffset = 0;
    for (const stage of roadmap) {
      if (!stage.tasks || !stage.tasks.length) continue;
      
      const scheduledDate = new Date(now.getTime() + 1000 * 60 * 60 * 24 * daysOffset);
      
      for (const item of stage.tasks) {
        let matchedTopic = workspace.topics.find(t => item.topicName && item.topicName.toLowerCase().includes(t.name.toLowerCase()));
        if (!matchedTopic) {
          matchedTopic = workspace.topics.find(t => item.title.toLowerCase().includes(t.name.toLowerCase()));
        }
        
        await prisma.studyPlanItem.create({
          data: {
            workspaceId,
            topicId: matchedTopic ? matchedTopic.id : null,
            title: item.title,
            description: stage.stage, // We store the T-Minus stage in description to render it in UI
            itemType: item.type === 'Practice' ? 'quiz' : item.type === 'Review' ? 'summary' : 'flashcard',
            scheduledFor: scheduledDate,
            priority: stage.order.toString(), // We store the order logic in priority to sort it sequentially
            status: 'pending',
            estimatedMinutes: item.durationMins || 30
          }
        });
      }
      daysOffset++;
    }
    
  } catch (error) {
    console.error("Error generating AI study plan, falling back to static generation:", error);
    // Fallback: schedule one topic per day
    let dayOffset = 0;
    for (const topic of workspace.topics) {
      const scheduledDate = new Date(now.getTime() + 1000 * 60 * 60 * 24 * dayOffset);
      await prisma.studyPlanItem.create({
        data: {
          workspaceId,
          topicId: topic.id,
          title: `Review ${topic.name}`,
          description: `Generated fallback task to master ${topic.name}`,
          itemType: 'ai_review',
          scheduledFor: scheduledDate,
          priority: 'high',
          status: 'pending',
          estimatedMinutes: 30
        }
      });
      dayOffset++;
    }
  }
};

module.exports = {
  processMaterialChunks,
  extractTopicsFromText,
  handleParseMaterial,
  handleExtractTopics,
  handleGenerateAssets,
  getRelevantContext,
  generateStudyPlan
};
