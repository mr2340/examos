const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Initialize payments requires auth
router.post('/initialize-course', protect, paymentController.initializeCoursePayment);

// Simulated checkout for cart
router.post('/checkout', protect, paymentController.simulatedCartCheckout);

// Webhook must remain public so Paystack servers can ping it
// (Note: Signature verification happens inside the controller)
// The raw body is required for verification, which is handled in server.js
router.post('/webhook', paymentController.paystackWebhook);

module.exports = router;
