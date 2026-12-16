const { createClient } = require('redis');
const NodeCache = require('node-cache');

const memoryCache = new NodeCache({ stdTTL: 3600, checkperiod: 120 });
let redisClient = null;
let isRedisConnected = false;

const initCache = async () => {
  try {
    let hasWarned = false;
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: false // Stop infinite retry spam
      }
    });

    redisClient.on('error', (err) => {
      if (!hasWarned) {
        console.warn('⚠️ Redis connection error, falling back to in-memory cache.', err.message);
        hasWarned = true;
      }
      isRedisConnected = false;
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis connected successfully!');
      isRedisConnected = true;
    });

    await redisClient.connect();
  } catch (error) {
    console.warn('⚠️ Failed to initialize Redis, using node-cache fallback.', error.message);
    isRedisConnected = false;
  }
};

const getCache = async (key) => {
  if (isRedisConnected && redisClient) {
    try {
      const data = await redisClient.get(key);
      if (data) return JSON.parse(data);
    } catch (err) {
      console.error('Redis get error:', err);
    }
  }
  
  // Fallback to memory
  return memoryCache.get(key);
};

const setCache = async (key, value, ttlSeconds = 3600) => {
  if (isRedisConnected && redisClient) {
    try {
      await redisClient.setEx(key, ttlSeconds, JSON.stringify(value));
      return;
    } catch (err) {
      console.error('Redis set error:', err);
    }
  }
  
  // Fallback to memory
  memoryCache.set(key, value, ttlSeconds);
};

const clearCache = async (pattern) => {
  if (isRedisConnected && redisClient) {
    try {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
    } catch (err) {
      console.error('Redis clear error:', err);
    }
  } else {
    // Basic memory cache clearing (doesn't fully support wildcards out of the box, so we flush all for simplicity if pattern is *)
    memoryCache.flushAll();
  }
};

// Initialize connection automatically when imported
initCache();

module.exports = {
  getCache,
  setCache,
  clearCache
};
