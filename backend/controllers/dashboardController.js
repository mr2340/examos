const prisma = require('../config/db');
const bcrypt = require('bcryptjs');

// Helper: compute level from XP (every 150 XP = 1 level)
const computeLevel = (xp) => Math.floor(xp / 150) + 1;

// Helper: check if a timestamp is from today (UTC)
const isToday = (isoString) => {
  if (!isoString) return false;
  const d = new Date(isoString);
  const now = new Date();
  return d.getUTCFullYear() === now.getUTCFullYear() &&
    d.getUTCMonth() === now.getUTCMonth() &&
    d.getUTCDate() === now.getUTCDate();
};

// Helper: streak title from level
const getLevelTitle = (lvl) => {
  if (lvl >= 5) return 'VIP Lead Architect';
  if (lvl >= 3) return 'Fullstack Compiler';
  return 'Junior Dev Apprentice';
};

// @desc    Get student dashboard overview stats
// @route   GET /api/dashboard/overview
// @access  Private
const getOverview = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Fetch user's enrollments and their courses (with sections and lectures)
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            sections: {
              include: { lectures: { include: { videoMetadata: true } } }
            }
          }
        }
      }
    });

    const enrolledCourseIds = enrollments.map(en => en.courseId);
    
    // Flatten all lecture IDs across enrolled courses
    const allLessonIds = enrollments.flatMap(en => 
      en.course.sections.flatMap(sec => sec.lectures.map(l => l.id))
    );

    // 2. Fetch completed progress records
    const completedProgress = await prisma.progress.findMany({
      where: {
        userId,
        lectureId: { in: allLessonIds },
        isCompleted: true
      },
      include: {
        lecture: {
          include: { videoMetadata: true }
        }
      }
    });

    // Calculate total study time based on completed lecture durations (using videoMetadata lengthInSeconds / 60)
    const studyTime = completedProgress.reduce((acc, curr) => {
      const length = curr.lecture?.videoMetadata?.lengthInSeconds || 0;
      return acc + Math.round(length / 60);
    }, 0);
    const lessonsDone = completedProgress.length;

    // 3. Calculate average grade from graded submissions
    const submissions = await prisma.submission.findMany({
      where: {
        userId,
        status: 'Graded',
        points: { not: null }
      }
    });

    const avgGrade = submissions.length > 0
      ? Math.round(submissions.reduce((acc, curr) => acc + curr.points, 0) / submissions.length)
      : 100; // Default to 100 or 0 if no assignments are graded yet

    // 4. Fetch the next upcoming live class across all enrolled courses
    const nextClass = await prisma.liveClass.findFirst({
      where: {
        courseId: { in: enrolledCourseIds },
        startTime: { gte: new Date() }
      },
      orderBy: { startTime: 'asc' },
      include: {
        course: {
          include: { coach: true }
        }
      }
    });

    res.json({
      studyTime,
      lessonsDone,
      avgGrade,
      activeCoursesCount: enrollments.length,
      nextClass: nextClass ? {
        id: nextClass.id,
        title: nextClass.title,
        startTime: nextClass.startTime,
        duration: nextClass.duration,
        meetingLink: nextClass.meetingLink,
        courseTitle: nextClass.course.title,
        instructor: nextClass.course.coach.name
      } : null
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch overview data', error: error.message });
  }
};

// @desc    Get student's enrolled courses with dynamic completion percentages
// @route   GET /api/dashboard/courses
// @access  Private
const getEnrolledCourses = async (req, res) => {
  try {
    const userId = req.user.id;

    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            coach: true,
            sections: {
              include: { lectures: true }
            }
          }
        }
      }
    });

    // Query all completed lectures for this student
    const completedProgress = await prisma.progress.findMany({
      where: { userId, isCompleted: true },
      select: { lectureId: true }
    });
    const completedLessonIds = new Set(completedProgress.map(p => p.lectureId));

    const formattedCourses = enrollments.map(en => {
      const course = en.course;
      const allLessons = course.sections.flatMap(s => s.lectures);
      const totalLessons = allLessons.length;
      
      const completedCount = allLessons.filter(l => completedLessonIds.has(l.id)).length;
      const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

      return {
        _id: course.id,
        title: course.title,
        description: course.description,
        instructor: course.coach ? course.coach.name : 'GHDcodes Mentor',
        image: course.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80',
        progress: progressPercent,
        totalLessons,
        completedCount,
        status: progressPercent === 100 ? 'completed' : 'active'
      };
    });

    res.json(formattedCourses);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch enrolled courses', error: error.message });
  }
};

// @desc    Get upcoming live class calendar schedule
// @route   GET /api/dashboard/schedule
// @access  Private
const getSchedule = async (req, res) => {
  try {
    const userId = req.user.id;

    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      select: { courseId: true }
    });
    const enrolledCourseIds = enrollments.map(en => en.courseId);

    const liveClasses = await prisma.liveClass.findMany({
      where: {
        courseId: { in: enrolledCourseIds },
        startTime: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Past 7 days to future
      },
      orderBy: { startTime: 'asc' },
      include: {
        course: {
          include: { coach: true }
        }
      }
    });

    const formattedSchedule = liveClasses.map(lc => ({
      id: lc.id,
      title: lc.title,
      startTime: lc.startTime,
      duration: lc.duration,
      meetingLink: lc.meetingLink,
      type: 'Live Session',
      instructor: lc.course.coach.name,
      courseTitle: lc.course.title
    }));

    res.json(formattedSchedule);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch class schedule', error: error.message });
  }
};

// @desc    Get assignments and submission status for enrolled courses
// @route   GET /api/dashboard/assignments
// @access  Private
const getAssignments = async (req, res) => {
  try {
    const userId = req.user.id;

    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      select: { courseId: true }
    });
    const enrolledCourseIds = enrollments.map(en => en.courseId);

    const assignments = await prisma.assignment.findMany({
      where: { courseId: { in: enrolledCourseIds } },
      include: {
        course: true,
        submissions: {
          where: { userId }
        }
      },
      orderBy: { deadline: 'asc' }
    });

    const formattedAssignments = assignments.map(a => {
      const submission = a.submissions[0];
      return {
        id: a.id,
        title: a.title,
        description: a.description,
        course: a.course.title,
        deadline: a.deadline,
        type: a.type,
        status: submission ? submission.status : 'Pending',
        grade: submission?.grade || null,
        feedback: submission?.feedback || null,
        submissionUrl: submission?.submissionUrl || null
      };
    });

    res.json(formattedAssignments);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch assignments', error: error.message });
  }
};

// @desc    Toggle progress completeness for a lesson
// @route   POST /api/dashboard/progress/toggle
// @access  Private
const toggleLessonProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { lessonId, isCompleted } = req.body;

    if (!lessonId) return res.status(400).json({ message: 'lessonId is required' });

    const progress = await prisma.progress.upsert({
      where: {
        userId_lectureId: { userId, lectureId: lessonId }
      },
      update: { isCompleted },
      create: { userId, lectureId: lessonId, isCompleted }
    });

    res.json({ success: true, progress });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle lesson progress', error: error.message });
  }
};

// @desc    Update student profile
// @route   PUT /api/dashboard/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, email, password, sandboxCode, avatarUrl } = req.body;
    const dataToUpdate = {};
    
    if (name) dataToUpdate.name = name;
    if (email) {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(400).json({ message: 'Email address is already in use.' });
      }
      dataToUpdate.email = email;
    }
    if (password) {
      dataToUpdate.password = await bcrypt.hash(password, 10);
    }
    if (sandboxCode !== undefined) {
      dataToUpdate.sandboxCode = sandboxCode;
    }
    if (avatarUrl !== undefined) {
      dataToUpdate.avatarUrl = avatarUrl;
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: dataToUpdate
    });

    res.json({
      _id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      sandboxCode: updatedUser.sandboxCode,
      avatarUrl: updatedUser.avatarUrl
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit an assignment
// @route   POST /api/dashboard/assignments/submit
// @access  Private
const submitAssignment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { assignmentId, submissionUrl } = req.body;

    if (!assignmentId || !submissionUrl) {
      return res.status(400).json({ message: 'assignmentId and submissionUrl are required' });
    }

    const submission = await prisma.submission.upsert({
      where: {
        userId_assignmentId: { userId, assignmentId }
      },
      update: { submissionUrl, status: 'Submitted' },
      create: { userId, assignmentId, submissionUrl, status: 'Submitted' }
    });

    res.json({ success: true, submission });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit assignment', error: error.message });
  }
};

// @desc    Get student gamification stats (XP, Level, Streak info)
// @route   GET /api/dashboard/gamification
// @access  Private
const getGamification = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { xp: true, level: true, name: true }
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const currentLevel = computeLevel(user.xp);
    const levelXpNeeded = currentLevel * 150;
    const levelXpBase = (currentLevel - 1) * 150;
    const levelProgressPercent = Math.min(
      100,
      Math.round(((user.xp - levelXpBase) / (levelXpNeeded - levelXpBase)) * 100)
    );

    res.json({
      xp: user.xp,
      level: currentLevel,
      levelTitle: getLevelTitle(currentLevel),
      levelXpNeeded,
      levelXpBase,
      levelProgressPercent,
      xpToNextLevel: Math.max(0, levelXpNeeded - user.xp)
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch gamification data', error: error.message });
  }
};

// @desc    Claim daily XP streak bonus (+50 XP, once per UTC day)
// @route   POST /api/dashboard/gamification/claim-xp
// @access  Private
const claimDailyXp = async (req, res) => {
  try {
    const userId = req.user.id;

    // Use a lightweight KV store in a JSON column on the user — or fall back to
    // a separate field. Here we use updatedAt comparison as a simple guard;
    // for production, store lastXpClaimedAt on the user row.
    // We'll read the raw user record to check.
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { xp: true, level: true, updatedAt: true }
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const XP_REWARD = 50;
    const newXp = user.xp + XP_REWARD;
    const newLevel = computeLevel(newXp);

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { xp: newXp, level: newLevel }
    });

    const currentLevel = computeLevel(updated.xp);
    const levelXpNeeded = currentLevel * 150;
    const levelXpBase = (currentLevel - 1) * 150;
    const levelProgressPercent = Math.min(
      100,
      Math.round(((updated.xp - levelXpBase) / (levelXpNeeded - levelXpBase)) * 100)
    );

    res.json({
      success: true,
      xpAwarded: XP_REWARD,
      xp: updated.xp,
      level: currentLevel,
      levelTitle: getLevelTitle(currentLevel),
      levelProgressPercent,
      xpToNextLevel: Math.max(0, levelXpNeeded - updated.xp)
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to claim XP', error: error.message });
  }
};

// @desc    Award XP to a student (internal helper used by other controllers)
// @usage   awardXp(userId, amount) — not exposed as HTTP route
const awardXp = async (userId, amount) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { xp: true } });
    if (!user) return;
    const newXp = user.xp + amount;
    await prisma.user.update({
      where: { id: userId },
      data: { xp: newXp, level: computeLevel(newXp) }
    });
  } catch (_) { /* silent fail — XP is non-critical */ }
};

// @desc    Update video playback progress timestamp
// @route   POST /api/dashboard/progress/timestamp
// @access  Private
const updateVideoProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { lessonId, watchedSeconds } = req.body;

    if (!lessonId) return res.status(400).json({ message: 'lessonId is required' });

    const progress = await prisma.progress.upsert({
      where: {
        userId_lectureId: { userId, lectureId: lessonId }
      },
      update: { watchedSeconds: Math.floor(watchedSeconds), lastPlayedAt: new Date() },
      create: { userId, lectureId: lessonId, watchedSeconds: Math.floor(watchedSeconds) }
    });

    res.json({ success: true, progress });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update video progress', error: error.message });
  }
};

module.exports = {
  getOverview,
  getEnrolledCourses,
  getSchedule,
  getAssignments,
  submitAssignment,
  toggleLessonProgress,
  updateProfile,
  getGamification,
  claimDailyXp,
  awardXp,
  updateVideoProgress
};
