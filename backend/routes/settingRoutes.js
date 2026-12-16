const express = require('express');
const router = express.Router();
const settingController = require('../controllers/settingController');
const { protect } = require('../middleware/authMiddleware');

const restrictToAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(403).json({ message: 'Forbidden. Admin credentials required.' });
  }
};

router.use(protect);
router.use(restrictToAdmin);

router.route('/')
  .get(settingController.getSettings)
  .post(settingController.updateSettings);

module.exports = router;
