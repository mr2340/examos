const express = require('express');
const router = express.Router();
const aiTutorController = require('../controllers/aiTutorController');
// const { protect } = require('../middleware/authMiddleware');

// router.use(protect);

router.post('/ask', aiTutorController.askAi);
router.post('/generate-flashcards', aiTutorController.generateFlashcards);
router.post('/translate', aiTutorController.translateText);

module.exports = router;
