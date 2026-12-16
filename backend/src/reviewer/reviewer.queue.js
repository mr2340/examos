const { Queue } = require('bullmq');
const { redis } = require('./reviewer.cache');

const reviewQueue = new Queue('ghd-code-reviews', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { count: 200 },
    removeOnFail: { age: 60 * 60 * 24 },
  },
});

reviewQueue.on('error', (err) => {
  // Suppress unhandled rejections to prevent server crash when Redis is offline
});

module.exports = { reviewQueue };
