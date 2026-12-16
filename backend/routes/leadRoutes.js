const express = require('express');
const router = express.Router();
const prisma = require('../config/db');

const formatLead = (l) => ({
  ...l,
  _id: l.id
});

// Get all leads
router.get('/', async (req, res) => {
  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(leads.map(formatLead));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a lead (public route for contact form)
router.post('/', async (req, res) => {
  try {
    const { name, service, email, status } = req.body;
    if (!name || !email || !service) {
      return res.status(400).json({ message: 'Name, email, and service are required' });
    }

    const newLead = await prisma.lead.create({
      data: {
        name,
        service,
        email,
        status: status || 'new'
      }
    });
    res.status(201).json(formatLead(newLead));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update lead status
router.patch('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const lead = await prisma.lead.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json(formatLead(lead));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete lead
router.delete('/:id', async (req, res) => {
  try {
    await prisma.lead.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Lead deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
