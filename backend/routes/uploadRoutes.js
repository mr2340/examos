const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect } = require('../middleware/authMiddleware');

router.post('/image', protect, upload.single('image'), (req, res) => {
  if (req.file) {
    // If using Cloudinary, req.file.path is the URL. Otherwise, serve from local /uploads.
    const url = req.file.path.startsWith('http')
      ? req.file.path
      : `/uploads/${req.file.filename}`;
    res.json({ url, imageUrl: url });
  } else {
    res.status(400).json({ message: 'No file uploaded' });
  }
});

router.post('/video', protect, upload.single('video'), (req, res) => {
  if (req.file) {
    const url = req.file.path.startsWith('http')
      ? req.file.path
      : `/uploads/${req.file.filename}`;
    res.json({ url, videoUrl: url });
  } else {
    res.status(400).json({ message: 'No file uploaded' });
  }
});

router.post('/pdf', protect, upload.single('pdf'), (req, res) => {
  if (req.file) {
    const url = req.file.path.startsWith('http')
      ? req.file.path
      : `/uploads/${req.file.filename}`;
    res.json({ url, pdfUrl: url });
  } else {
    res.status(400).json({ message: 'No file uploaded' });
  }
});

module.exports = router;
