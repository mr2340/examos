process.on('uncaughtException', err => {
  console.log('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const prisma = require('./config/db');

const app = express();

// 1. CORS MUST BE FIRST to handle preflight
app.use(cors({
  origin: '*', // For development, allow everything to eliminate CORS as a variable
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
}));

// 2. Standard Middleware
// We need raw body for the webhook signature verification before express.json() parses it
app.use(express.json({
  limit: '10mb',
  verify: (req, res, buf) => {
    if (req.originalUrl.includes('/webhook')) {
      req.rawBody = buf;
    }
  }
}));

// 3. Security Middleware (Reduced for Express 5 compatibility)
app.use(helmet({
  contentSecurityPolicy: false,
}));

// 4. Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 200 : 2000,
  message: 'Too many requests from this IP, please try again later.',
  skip: (req) => {
    // Skip rate limiting entirely for localhost in development
    const ip = req.ip || req.connection.remoteAddress || '';
    return process.env.NODE_ENV !== 'production' && 
      (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1');
  }
});
app.use('/api/', limiter);

// Routes
app.get('/', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ 
      message: 'GHDcodes API is running',
      database: 'connected (Prisma/MySQL)'
    });
  } catch (err) {
    res.status(500).json({ 
      message: 'GHDcodes API is running',
      database: 'disconnected',
      error: err.message
    });
  }
});

// Import Utilities & Global Error Handler
const AppError = require('./utils/AppError');
const globalErrorHandler = require('./middleware/errorHandler');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const agencyRoutes = require('./routes/agencyRoutes');
const aiRoutes = require('./routes/aiRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const requestRoutes = require('./routes/requestRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const settingRoutes = require('./routes/settingRoutes');
const projectRoutes = require('./routes/projectRoutes');
const leadRoutes = require('./routes/leadRoutes');
const bunnyRoutes = require('./routes/bunnyRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const reviewerRoutes = require('./src/reviewer/reviewer.routes');
const tutorRoutes = require('./routes/tutorRoutes');
const aiTutorRoutes = require('./routes/aiTutorRoutes');
const examOsRoutes = require('./routes/examOsRoutes');
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/agency', agencyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/bunny', bunnyRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/reviewer', reviewerRoutes);
app.use('/api/tutor', tutorRoutes);
app.use('/api/ai-tutor', aiTutorRoutes);
app.use('/api/examos', examOsRoutes);

// Serve uploads folder statically for local file uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Catch-all route for undefined endpoints (Express 5+ compatible)
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handling Middleware
app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;
const httpServer = http.createServer(app);

// Initialize WebSockets
const { initSocket } = require('./utils/socketManager');
initSocket(httpServer);

// Initialize Cron Workers
const { initCourseReminders } = require('./cron/courseReminders');
initCourseReminders();

const { initExamOsDailyFeed } = require('./cron/examOsDailyFeed');
initExamOsDailyFeed();

// Initialize BullMQ Workers
// Disabled to prevent Upstash 'Stream isn't writeable' errors on free tier.
// Workers are currently bypassed by in-process execution in examos.queue.js
// require('./services/examos.worker');
// require('./src/reviewer/reviewer.worker');

const server = httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server spinning at http://0.0.0.0:${PORT}`);
  
  // Auto-retry stuck materials on server start
  setTimeout(async () => {
    try {
      const { enqueueExamJob } = require('./services/examos.queue');
      const stuckMaterials = await prisma.examMaterial.findMany({ 
        where: { processingStatus: { in: ['processing', 'pending'] } } 
      });
      if (stuckMaterials.length > 0) {
        console.log(`[Startup] Found ${stuckMaterials.length} stuck materials. Re-queueing...`);
        for (const m of stuckMaterials) {
          await enqueueExamJob(m.id, false, null);
        }
      }
    } catch (err) {
      console.error('[Startup] Error checking stuck materials:', err.message);
    }
  }, 3000);
});

process.on('unhandledRejection', err => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
 
 
 
 
 
// nodemon restart trigger for google oauth
