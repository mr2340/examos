const prisma = require('../config/db');

// Helper to calculate level based on XP (100 XP per level)
const calculateLevel = (xp) => {
  return Math.floor(xp / 100) + 1;
};

// @desc    Claim daily streak and award XP
// @route   PUT /api/users/claim-streak
// @access  Private
exports.claimDailyStreak = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const now = new Date();
    const lastLogin = user.lastLoginDate ? new Date(user.lastLoginDate) : null;
    
    let newStreak = user.streak;
    let xpGained = 0;
    
    // Normalize dates to midnight to easily compare days
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lastLoginDay = lastLogin ? new Date(lastLogin.getFullYear(), lastLogin.getMonth(), lastLogin.getDate()) : null;
    
    if (!lastLoginDay) {
      // First ever login
      newStreak = 1;
      xpGained = 50; // Welcome XP bonus
    } else {
      const diffTime = Math.abs(today - lastLoginDay);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays === 0) {
        // Already claimed today
        return res.status(200).json({ 
          status: 'success', 
          message: 'Already claimed today',
          data: { xpGained: 0, newStreak, totalXp: user.xp, level: user.level }
        });
      } else if (diffDays === 1) {
        // Consecutive day
        newStreak += 1;
        xpGained = 10; // Daily login XP
      } else {
        // Streak broken
        newStreak = 1;
        xpGained = 10;
      }
    }

    // Every 7 days, give bonus XP
    if (newStreak % 7 === 0) {
      xpGained += 50;
    }

    const newTotalXp = user.xp + xpGained;
    const newLevel = calculateLevel(newTotalXp);
    
    // Check if leveled up to trigger a notification (WebSockets could be used here)
    if (newLevel > user.level) {
      const { notifyUser } = require('../utils/socketManager');
      notifyUser(userId, 'level_up', { newLevel, totalXp: newTotalXp });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        streak: newStreak,
        xp: newTotalXp,
        level: newLevel,
        lastLoginDate: now
      },
      select: {
        id: true,
        xp: true,
        level: true,
        streak: true,
        lastLoginDate: true
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Streak claimed successfully',
      data: {
        xpGained,
        newStreak: updatedUser.streak,
        totalXp: updatedUser.xp,
        level: updatedUser.level
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Failed to claim streak', error: err.message });
  }
};

// @desc    Award XP for completing a task/lesson
// @route   POST /api/users/award-xp
// @access  Private
exports.awardXp = async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const userId = req.user.id;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid XP amount' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const newTotalXp = user.xp + parseInt(amount);
    const newLevel = calculateLevel(newTotalXp);

    if (newLevel > user.level) {
      const { notifyUser } = require('../utils/socketManager');
      notifyUser(userId, 'level_up', { newLevel, totalXp: newTotalXp });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        xp: newTotalXp,
        level: newLevel
      },
      select: { xp: true, level: true, streak: true }
    });

    res.status(200).json({
      status: 'success',
      message: `Awarded ${amount} XP for ${reason || 'completing a task'}`,
      data: {
        totalXp: updatedUser.xp,
        level: updatedUser.level
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to award XP', error: err.message });
  }
};
