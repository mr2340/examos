const express = require('express');
const bunnyController = require('../controllers/bunnyController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Webhook doesn't use auth middleware
router.post('/webhook', bunnyController.bunnyWebhook);

// Only admin/coach can create videos
router.use(protect);
router.use(restrictTo('ADMIN', 'COACH'));

router.post('/create-video', bunnyController.createVideo);
router.put('/mock-upload', bunnyController.mockUpload);

module.exports = router;
