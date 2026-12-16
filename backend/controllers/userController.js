const prisma = require('../config/db');

exports.addXP = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Invalid XP amount' });

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const newXp = user.xp + amount;
    const newLevel = Math.floor(newXp / 1000) + 1; // Assuming 1 level per 1000 XP

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { xp: newXp, level: newLevel },
      select: { xp: true, level: true }
    });

    res.status(200).json({ status: 'success', data: { xp: updatedUser.xp, level: updatedUser.level } });
  } catch (err) {
    res.status(500).json({ message: 'Error adding XP', error: err.message });
  }
};

exports.saveOnboarding = async (req, res) => {
  try {
    const { learningGoals, skillLevel, bio, learningStyle, timeCommitment } = req.body;
    
    // Construct extended goals JSON
    const goalsPayload = {
      topics: learningGoals || [],
      style: learningStyle || 'Interactive',
      time: timeCommitment || '1-2 hours/week'
    };

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        onboardingCompleted: true,
        learningGoals: goalsPayload,
        ...(skillLevel && { skillLevel }),
        ...(bio && { bio })
      },
      select: { name: true, email: true, onboardingCompleted: true, learningGoals: true, skillLevel: true, bio: true }
    });

    // Send onboarding complete email
    const sendEmail = require('../utils/sendEmail');
    const { onboardingCompleteEmail } = require('../utils/emailTemplates');
    try {
      await sendEmail({
        email: updatedUser.email,
        subject: '🚀 Welcome! Your Developer Profile is Ready.',
        message: `Your learning profile is complete.`,
        html: onboardingCompleteEmail(
          updatedUser.name, 
          updatedUser.skillLevel, 
          goalsPayload.topics, 
          goalsPayload.style, 
          goalsPayload.time, 
          updatedUser.bio
        )
      });
    } catch (emailErr) {
      console.error("Failed to send onboarding email:", emailErr);
    }

    res.status(200).json({ status: 'success', data: { user: updatedUser } });
  } catch (err) {
    res.status(500).json({ message: 'Error saving onboarding data', error: err.message });
  }
};
