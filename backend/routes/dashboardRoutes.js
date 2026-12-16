const express = require('express');
const router = express.Router();
const { 
  getOverview, 
  getEnrolledCourses, 
  getSchedule, 
  getAssignments,
  submitAssignment,
  toggleLessonProgress,
  updateProfile,
  getGamification,
  claimDailyXp
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

router.get('/overview', protect, getOverview);
router.get('/courses', protect, getEnrolledCourses);
router.get('/schedule', protect, getSchedule);
router.get('/assignments', protect, getAssignments);
router.post('/assignments/submit', protect, submitAssignment);
router.post('/progress/toggle', protect, toggleLessonProgress);
router.post('/progress/timestamp', protect, require('../controllers/dashboardController').updateVideoProgress);
router.put('/profile', protect, updateProfile);

// Gamification routes
router.get('/gamification', protect, getGamification);
router.post('/gamification/claim-xp', protect, claimDailyXp);

module.exports = router;
