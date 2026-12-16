const express = require('express');
const agencyController = require('../controllers/agencyController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// All agency financial endpoints are strictly Admin-only
router.use(protect, restrictTo('ADMIN'));

router.get('/invoices', agencyController.getInvoices);
router.post('/invoices', agencyController.createInvoice);

module.exports = router;
