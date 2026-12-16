const prisma = require('../config/db');

// @desc    Get all active invoices
// @route   GET /api/agency/invoices
// @access  Private (Admin)
exports.getInvoices = async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ status: 'success', data: { invoices } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch invoices', error: err.message });
  }
};

// @desc    Create a new invoice/milestone for an Agency client
// @route   POST /api/agency/invoices
// @access  Private (Admin)
exports.createInvoice = async (req, res) => {
  try {
    const { clientName, clientEmail, amount, milestones } = req.body;
    
    const invoice = await prisma.invoice.create({
      data: {
        clientName,
        clientEmail,
        amount,
        milestones: milestones || []
      }
    });

    res.status(201).json({ status: 'success', data: { invoice } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create invoice', error: err.message });
  }
};
