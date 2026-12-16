const express = require('express');
const curriculumController = require('../controllers/curriculumController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router({ mergeParams: true });

router.use(protect);
router.use(restrictTo('ADMIN', 'COACH'));

// Base: /api/courses/curriculum or /api/courses/:courseId/curriculum

// Section Routes
router.post('/sections', curriculumController.createSection); // Requires :courseId in params if mounted at /api/courses/:courseId/curriculum
router.post('/sections/:sectionId/lectures', curriculumController.createLecture);

// Lecture Routes
router.patch('/lectures/:lectureId', curriculumController.updateLecture);
router.post('/lectures/:lectureId/questions', curriculumController.createQuizQuestion);
router.post('/lectures/:lectureId/attachments', curriculumController.addAttachment);
router.delete('/lectures/:lectureId/attachments/:attachmentId', curriculumController.deleteAttachment);

// Reordering
router.put('/reorder', curriculumController.reorderCurriculum); // Requires :courseId in params

module.exports = router;
