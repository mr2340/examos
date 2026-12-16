const express = require('express');
const router = express.Router();
const multer = require('multer');
const { QueueEvents } = require('bullmq');
const { reviewQueue } = require('./reviewer.queue');
const { redis, getCached } = require('./reviewer.cache');
const { hashCode, cleanCode } = require('./reviewer.cleaner');
const { fetchFromGitHub } = require('./reviewer.github');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max (since zip archives might be slightly larger)
  fileFilter: (req, file, cb) => {
    const allowed = ['.js','.jsx','.ts','.tsx','.py','.go','.java',
                     '.css','.html','.json','.php','.rb','.rs','.cpp','.c',
                     '.sql','.cs','.kt','.swift','.zip'];
    const ext = '.' + file.originalname.split('.').pop().toLowerCase();
    allowed.includes(ext) ? cb(null, true) : cb(new Error('File type not supported'));
  },
});

// Helper — queue a review job or return cache hit
async function queueReview(res, code, filename, mode) {
  if (!code || code.trim().length < 20) {
    return res.status(400).json({ error: 'Please provide at least 20 characters of code.' });
  }

  const hash = hashCode(code);

  // Cache hit — instant result, no API call
  const cached = await getCached(hash);
  if (cached) {
    console.log('[Routes] Cache HIT');
    return res.json({ status: 'cached', result: { ...cached, cached: true } });
  }

  const job = await reviewQueue.add('review', { code, filename, cacheKey: hash, mode });
  return res.json({ status: 'queued', jobId: job.id });
}

// --- PASTE CODE ---
router.post('/paste', async (req, res) => {
  try {
    const { code, filename } = req.body;
    await queueReview(res, code, filename || 'snippet', 'paste');
  } catch (err) {
    console.error('[Routes] /paste error:', err.message);
    res.status(500).json({ error: 'Review failed. Please try again.' });
  }
});

// --- FILE UPLOAD ---
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file received.' });
    
    let code = '';
    const filename = req.file.originalname;
    const ext = '.' + filename.split('.').pop().toLowerCase();

    if (ext === '.zip') {
      const AdmZip = require('adm-zip');
      const zip = new AdmZip(req.file.buffer);
      const zipEntries = zip.getEntries();
      let combinedCode = '';
      let fileCount = 0;
      const maxFiles = 5;

      const allowedCodeExts = ['.js','.jsx','.ts','.tsx','.py','.go','.java',
                               '.css','.html','.json','.php','.rb','.rs','.cpp','.c',
                               '.sql','.cs','.kt','.swift'];

      for (const entry of zipEntries) {
        if (entry.isDirectory) continue;
        const entryExt = '.' + entry.name.split('.').pop().toLowerCase();
        if (allowedCodeExts.includes(entryExt)) {
          if (fileCount >= maxFiles || combinedCode.length > 12000) break;
          const fileContent = entry.getData().toString('utf8');
          if (fileContent.trim().length > 0) {
            combinedCode += `\n\n// =========================================\n// File: ${entry.entryName}\n// =========================================\n${fileContent}`;
            fileCount++;
          }
        }
      }

      if (!combinedCode.trim()) {
        return res.status(400).json({ error: 'No supported code files found in the zip archive.' });
      }
      code = combinedCode.trim();
    } else {
      code = req.file.buffer.toString('utf-8');
    }

    await queueReview(res, code, filename, 'upload');
  } catch (err) {
    console.error('[Routes] /upload error:', err.message);
    res.status(500).json({ error: err.message || 'Upload failed.' });
  }
});

// --- GITHUB URL ---
router.post('/github', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || !url.includes('github.com')) {
      return res.status(400).json({ error: 'Please provide a valid GitHub file URL.' });
    }

    const { code, filename } = await fetchFromGitHub(url);
    await queueReview(res, code, filename, 'github');

  } catch (err) {
    console.error('[Routes] /github error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

// --- POLL STATUS ---
router.get('/status/:jobId', async (req, res) => {
  try {
    const job = await reviewQueue.getJob(req.params.jobId);
    if (!job) return res.status(404).json({ error: 'Job not found.' });

    const state = await job.getState();
    res.json({ state, progress: job.progress, result: job.returnvalue });
  } catch (err) {
    res.status(500).json({ error: 'Status check failed.' });
  }
});

// --- SSE STREAM (live progress) ---
router.get('/stream/:jobId', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);
  const events = new QueueEvents('ghd-code-reviews', { connection: redis });
  const id = req.params.jobId;

  events.on('progress', ({ jobId, data }) => {
    if (jobId === id) send({ type: 'progress', progress: data });
  });

  events.on('completed', ({ jobId, returnvalue }) => {
    if (jobId === id) {
      send({ type: 'completed', result: JSON.parse(returnvalue) });
      cleanup();
    }
  });

  events.on('failed', ({ jobId, failedReason }) => {
    if (jobId === id) {
      send({ type: 'failed', error: failedReason });
      cleanup();
    }
  });

  function cleanup() { events.close(); res.end(); }
  req.on('close', cleanup);
});

module.exports = router;
