/**
 * ExamOS AI Queue
 *
 * Relies on BullMQ for durable background jobs
 */

let _queue = null;

function initExamQueue() {
  try {
    const { Queue } = require('bullmq');
    const { redis } = require('../src/reviewer/reviewer.cache'); // Re-using existing Redis connection

    _queue = new Queue('exam-ai-pipeline', {
      connection: redis,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: { count: 100 },
        removeOnFail: { age: 60 * 60 * 24 },
      },
    });

    _queue.on('error', (err) => {
      console.error('[ExamOS Queue] BullMQ error:', err.message);
    });
    console.log('[ExamOS Queue] BullMQ queue ready.');

    // Schedule Daily Feed Generation
    _queue.add('daily_feed_generation', {}, {
      repeat: { pattern: '5 0 * * *' } // 00:05 every day
    }).catch(e => console.error('[ExamOS Queue] Failed to schedule daily feed:', e.message));

  } catch (e) {
    console.error('[ExamOS Queue] BullMQ init failed. Redis might be down:', e.message);
    _queue = null;
  }
}

/**
 * Enqueue a parsing job for an uploaded material.
 */
async function enqueueParseJob(materialId, isCramMode = false, userId = null) {
  if (_queue) {
    await _queue.add('parse_material', { materialId, isCramMode, userId });
  } else {
    console.error(`[ExamOS Queue] Cannot enqueue parse_material for ${materialId} - Queue offline.`);
  }
}

/**
 * Enqueue topic extraction job for an uploaded material.
 */
async function enqueueExtractTopicsJob(materialId, isCramMode = false, userId = null) {
  if (_queue) {
    await _queue.add('extract_topics', { materialId, isCramMode, userId });
  } else {
    console.error(`[ExamOS Queue] Cannot enqueue extract_topics for ${materialId} - Queue offline.`);
  }
}

/**
 * Enqueue asset generation job for a specific topic.
 */
async function enqueueGenerateAssetsJob(topicId, materialId, isCramMode = false, userId = null) {
  if (_queue) {
    await _queue.add('generate_assets', { topicId, materialId, isCramMode, userId });
  } else {
    console.error(`[ExamOS Queue] Cannot enqueue generate_assets for ${topicId} - Queue offline.`);
  }
}

// Boot the queue when this module loads
initExamQueue();

module.exports = { 
  enqueueParseJob, 
  enqueueExtractTopicsJob, 
  enqueueGenerateAssetsJob, 
  getQueue: () => _queue 
};
