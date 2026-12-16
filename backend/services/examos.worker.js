/**
 * ExamOS AI Worker
 * Run this as a separate process: node backend/services/examos.worker.js
 */
require('dotenv').config({ path: '../../.env' }); // Adjust if needed
const { Worker } = require('bullmq');
const { redis } = require('../src/reviewer/reviewer.cache');
const { notifyUser } = require('../utils/socketManager');
const { handleParseMaterial, handleExtractTopics, handleGenerateAssets } = require('./examAiPipeline');
const { generateDailyFeed } = require('../cron/examOsDailyFeed');

console.log('[ExamOS Worker] Starting standalone background worker...');

const _worker = new Worker('exam-ai-pipeline', async (job) => {
  const { materialId, topicId, isCramMode, userId } = job.data;
  console.log(`[ExamOS Worker] Processing job ${job.name} (Material: ${materialId || 'N/A'}, Topic: ${topicId || 'N/A'})`);

  switch (job.name) {
    case 'parse_material':
      if (userId) notifyUser(userId, 'pipeline_progress', { materialId, status: 'processing', message: 'Parsing uploaded material...' });
      await handleParseMaterial(materialId, isCramMode, userId);
      break;
      
    case 'extract_topics':
      if (userId) notifyUser(userId, 'pipeline_progress', { materialId, status: 'processing', message: 'Extracting key topics using AI...' });
      await handleExtractTopics(materialId, isCramMode, userId);
      break;

    case 'generate_assets':
      await handleGenerateAssets(topicId, materialId, isCramMode, userId);
      break;

    case 'processMaterial':
      // Legacy fallback
      await handleParseMaterial(materialId, isCramMode, userId);
      break;

    case 'daily_feed_generation':
      console.log(`[ExamOS Worker] Starting Daily Feed Generation...`);
      await generateDailyFeed();
      break;

    default:
      console.warn(`[ExamOS Worker] Unknown job name: ${job.name}`);
  }

  console.log(`[ExamOS Worker] Completed job ${job.name}`);
}, { connection: redis, concurrency: 5 });

_worker.on('failed', (job, err) =>
  console.error(`[ExamOS Worker] Job failed (material ${job?.data?.materialId}):`, err.message)
);
_worker.on('error', (err) => {
  console.error('[ExamOS Worker] Redis error:', err.message);
});

console.log('[ExamOS Worker] Background worker registered and listening for jobs.');

module.exports = { getWorker: () => _worker };
