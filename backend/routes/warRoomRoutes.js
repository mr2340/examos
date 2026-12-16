const express = require('express');
const warRoomController = require('../controllers/warRoomController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/generate-battle-plan', protect, warRoomController.generateBattlePlan);

module.exports = router;
