const express = require('express');
const router = express.Router();
const tutorController = require('../controllers/tutorController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/courses', tutorController.getCourses);
router.get('/stats', tutorController.getTutorStats);
router.get('/courses/:id', tutorController.getCourseOverview);
router.get('/courses/:id/modules/:moduleId/lessons/:lessonId', tutorController.getLesson);
router.post('/progress', tutorController.updateProgress);
router.post('/course-requests', tutorController.submitCourseRequest);

module.exports = router;
