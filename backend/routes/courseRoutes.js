const express = require('express');
const courseController = require('../controllers/courseController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const curriculumRoutes = require('./curriculumRoutes');

const router = express.Router();

router.get('/search', protect, courseController.searchCourses);
router.post('/request', protect, courseController.requestCourse);

router.get('/', courseController.getCourses);
router.get('/:id', courseController.getCourseById);

// Only Admins and Coaches can create courses
router.post('/', protect, restrictTo('ADMIN', 'COACH'), courseController.createCourse);

// Any authenticated user (like Students) can enroll
router.post('/:id/enroll', protect, courseController.enrollInCourse);

// Curriculum Building Routes (Nested router)
router.use('/:courseId/curriculum', curriculumRoutes);

router.put('/:id', protect, restrictTo('ADMIN', 'COACH'), courseController.updateCourse);
router.delete('/:id', protect, restrictTo('ADMIN'), courseController.deleteCourse);

module.exports = router;
