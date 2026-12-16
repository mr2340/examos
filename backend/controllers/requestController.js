const prisma = require('../config/db');

// @desc    Get all course requests
// @route   GET /api/requests
// @access  Private
exports.getRequests = async (req, res) => {
  try {
    const requests = await prisma.courseRequest.findMany({
      orderBy: { votes: 'desc' }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch course requests', error: error.message });
  }
};

// @desc    Create a new course request
// @route   POST /api/requests
// @access  Private
exports.createRequest = async (req, res) => {
  try {
    const { title, category } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const request = await prisma.courseRequest.create({
      data: {
        title,
        category: category || 'Frameworks',
        votes: 1 // Starts with 1 vote from the creator
      }
    });

    if (req.user && req.user.email) {
      const sendEmail = require('../utils/sendEmail');
      const { courseRequestEmail } = require('../utils/emailTemplates');
      sendEmail({
        email: req.user.email,
        subject: '📬 Course Request Received!',
        message: `Hi ${req.user.name},\n\nWe received your request for "${title}". Other users can now vote on it!`,
        html: courseRequestEmail(req.user.name, title)
      }).catch(err => console.error('Failed to send course request email:', err));
    }

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create course request', error: error.message });
  }
};

// @desc    Upvote a course request
// @route   POST /api/requests/:id/upvote
// @access  Private
exports.upvoteRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await prisma.courseRequest.findUnique({
      where: { id }
    });

    if (!request) {
      return res.status(404).json({ message: 'Course request not found' });
    }

    const updated = await prisma.courseRequest.update({
      where: { id },
      data: { votes: request.votes + 1 }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to upvote request', error: error.message });
  }
};
