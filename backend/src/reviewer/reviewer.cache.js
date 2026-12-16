const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableOfflineQueue: false,
  retryStrategy(times) {
    if (times > 3) return null; // Stop retrying — Redis is offline
    return Math.min(times * 1000, 3000);
  }
});

let loggedError = false;
redis.on('error', (err) => {
  if (!loggedError) {
    console.warn('[Redis] Offline: Project Reviewer cache & queue services will run in offline mode.');
    loggedError = true;
  }
});

const TTL = 60 * 60 * 24; // 24 hours

async function getCached(hash) {
  try {
    const val = await redis.get(`ghd:review:${hash}`);
    return val ? JSON.parse(val) : null;
  } catch { return null; }
}

async function setCache(hash, result) {
  try {
    await redis.setex(`ghd:review:${hash}`, TTL, JSON.stringify(result));
  } catch (err) {
    // Silent in console to prevent logs spamming
  }
}

module.exports = { redis, getCached, setCache };
