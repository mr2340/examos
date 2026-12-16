require('dotenv').config();
const { Worker } = require('bullmq');
const { redis, setCache } = require('./reviewer.cache');
const { reviewCode } = require('./reviewer.service');
const { cleanCode } = require('./reviewer.cleaner');

console.log('[Worker] GHD Review Worker started');

const worker = new Worker('ghd-code-reviews', async (job) => {
  const { code, filename, cacheKey, mode } = job.data;

  await job.updateProgress(10);
  const cleaned = cleanCode(code);
  console.log(`[Worker] Job ${job.id} | ~${Math.ceil(cleaned.length / 4)} tokens | mode: ${mode}`);

  await job.updateProgress(30);
  const result = await reviewCode(cleaned, filename, mode);

  await job.updateProgress(85);
  await setCache(cacheKey, result);

  await job.updateProgress(100);
  return result;

}, {
  connection: redis,
  concurrency: 2,
});

worker.on('completed', (job) => console.log(`[Worker] ✅ Done: ${job.id}`));
worker.on('failed', (job, err) => console.error(`[Worker] ❌ Failed: ${job?.id} — ${err.message}`));
