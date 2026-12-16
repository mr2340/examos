const express = require('express');
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Only authenticated students/users can access the AI Tutor engine
router.use(protect);

router.post('/generate', aiController.generateCourse);
router.post('/extend', aiController.extendCourse);
router.get('/courses', aiController.getGeneratedCourses);
router.post('/steps/toggle', aiController.toggleStepProgress);
router.post('/tutor', aiController.askTutor);
router.post('/tutor-chat', aiController.askTutorChat);
router.post('/lessons/generate-content', aiController.generateLessonTheory);
router.post('/generate-quiz', aiController.generateQuiz);
router.post('/generate-flashcards', aiController.generateFlashcards);
router.post('/review-code', aiController.reviewCode);
router.get('/review-history', aiController.getCodeReviews);

const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// Stubbed endpoints for deprecated exam-coach to prevent server crash
router.post('/exam-coach', upload.array('files', 10), (req, res) => {
  res.json({ success: true, message: 'Replaced by ExamOS' });
});
router.post('/exam-coach-evaluate', (req, res) => {
  res.json({ success: true, message: 'Replaced by ExamOS' });
});
router.get('/exam-coach-sessions', (req, res) => {
  res.json({ success: true, data: [] });
});

module.exports = router;
