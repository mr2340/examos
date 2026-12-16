const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, requestController.getRequests);
router.post('/', protect, requestController.createRequest);
router.post('/:id/upvote', protect, requestController.upvoteRequest);

module.exports = router;
