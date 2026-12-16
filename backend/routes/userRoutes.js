const express = require('express');
const userController = require('../controllers/userController');
const gamificationController = require('../controllers/gamificationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.put('/onboarding', protect, userController.saveOnboarding);

// Gamification
router.put('/claim-streak', protect, gamificationController.claimDailyStreak);
router.post('/award-xp', protect, gamificationController.awardXp);

module.exports = router;
