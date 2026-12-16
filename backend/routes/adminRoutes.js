const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');

// Middleware to restrict access to admins only
const restrictToAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(403).json({ message: 'Forbidden. Admin access required.' });
  }
};

// All admin routes are protected and restricted to Admin role
router.use(protect);
router.use(restrictToAdmin);

router.get('/overview-stats', adminController.getOverviewStats);
router.get('/students', adminController.getAllStudents);
router.post('/students', adminController.createStudent);
router.put('/students/:id', adminController.updateStudent);
router.patch('/students/:id/toggle', adminController.toggleStudentActive);
router.delete('/students/:id', adminController.deleteStudent);

router.get('/ai/courses', adminController.getAllGeneratedCourses);
router.get('/course-requests', adminController.getCourseRequests);

module.exports = router;
