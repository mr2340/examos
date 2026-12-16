const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Strict Rate Limiting for Auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 auth requests per window
  message: { message: 'Too many login attempts from this IP, please try again after 15 minutes' }
});

router.post('/register', authController.register);
router.post('/check-email', authController.checkEmail);
router.post('/verify-email', authController.verifyEmail);

// Apply limiter to login and forgot-password
router.post('/login', authLimiter, authController.login);
router.post('/forgot-password', authLimiter, authController.forgotPassword);

router.get('/me', protect, authController.getMe);
router.get('/profile', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);
router.put('/update-password', protect, authController.updatePassword);
router.post('/reset-password/:token', authController.resetPassword);

// OAuth Routes
router.get('/google/login', authController.googleLogin);
router.get('/google/callback', authController.googleCallback);

router.get('/github/login', authController.githubLogin);
router.get('/github/callback', authController.githubCallback);

module.exports = router;
