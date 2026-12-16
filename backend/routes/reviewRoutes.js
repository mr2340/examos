const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:courseId', reviewController.getCourseReviews);
router.post('/', protect, reviewController.addReview);

module.exports = router;
