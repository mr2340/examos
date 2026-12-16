const prisma = require('../config/db');
const AppError = require('../utils/AppError');

// @desc    Get all courses (for Tutor Workspace / Library)
// @route   GET /api/tutor/courses
// @access  Private
exports.getCourses = async (req, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        courseCategory: true,
      },
    });
    res.status(200).json({
      status: 'success',
      results: courses.length,
      data: {
        courses,
      },
    });
  } catch (error) {
    next(new AppError('Failed to fetch courses', 500));
  }
};

// @desc    Get tutor dashboard stats
// @route   GET /api/tutor/stats
// @access  Private
exports.getTutorStats = async (req, res, next) => {
  try {
    // If auth is bypassed or user not found, use a fallback user or mock data
    const userId = req.user?.id; 
    
    let stats = {
      inProgress: 0,
      lessonsCompleted: 0,
      flashcardsReviewed: 0,
      quizzesPassed: 0,
      streak: 0
    };

    if (userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      const enrollments = await prisma.enrollment.count({ where: { userId } });
      const progress = await prisma.progress.findMany({ 
        where: { userId, isCompleted: true },
        include: { lecture: true }
      });

      stats.inProgress = enrollments;
      stats.lessonsCompleted = progress.length;
      stats.quizzesPassed = progress.filter(p => p.lecture?.type === 'QUIZ').length;
      stats.streak = user?.streak || 0;
      stats.flashcardsReviewed = Math.floor(progress.length * 2.5); // Derived metric for now
    } else {
      // Mock data if no user is authenticated (development fallback)
      stats = {
        inProgress: 2,
        lessonsCompleted: 14,
        flashcardsReviewed: 45,
        quizzesPassed: 8,
        streak: 12
      };
    }

    res.status(200).json({
      status: 'success',
      data: { stats },
    });
  } catch (error) {
    next(new AppError('Failed to fetch stats', 500));
  }
};

// @desc    Get single course overview
// @route   GET /api/tutor/courses/:id
// @access  Private
exports.getCourseOverview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await prisma.course.findUnique({
      where: { id: id },
      include: {
        modules: {
          include: {
            lessons: true
          }
        },
        courseCategory: true,
      },
    });

    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        course,
      },
    });
  } catch (error) {
    next(new AppError('Failed to fetch course overview', 500));
  }
};

// @desc    Get specific lesson details
// @route   GET /api/tutor/courses/:id/modules/:moduleId/lessons/:lessonId
// @access  Private
exports.getLesson = async (req, res, next) => {
  try {
    const { lessonId } = req.params;
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        sections: true,
      },
    });

    if (!lesson) {
      return next(new AppError('Lesson not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        lesson,
      },
    });
  } catch (error) {
    next(new AppError('Failed to fetch lesson details', 500));
  }
};

// @desc    Update progress for a lesson/module
// @route   POST /api/tutor/progress
// @access  Private
exports.updateProgress = async (req, res, next) => {
  try {
    // Scaffolded for updating progress
    res.status(200).json({
      status: 'success',
      message: 'Progress updated',
    });
  } catch (error) {
    next(new AppError('Failed to update progress', 500));
  }
};

// @desc    Submit a request for a new course
// @route   POST /api/tutor/course-requests
// @access  Private
exports.submitCourseRequest = async (req, res, next) => {
  try {
    // Scaffolded for submitting a course request
    const { topic, targetAudience, objectives } = req.body;
    res.status(201).json({
      status: 'success',
      message: 'Course request submitted successfully',
      data: { topic }
    });
  } catch (error) {
    next(new AppError('Failed to submit course request', 500));
  }
};
