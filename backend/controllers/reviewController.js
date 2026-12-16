const prisma = require('../config/db');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// @desc    Add or update a review
// @route   POST /api/reviews
// @access  Private (Student)
exports.addReview = catchAsync(async (req, res, next) => {
  const { courseId, rating, comment } = req.body;
  const userId = req.user.id;

  if (!courseId || !rating) {
    return next(new AppError('Please provide courseId and rating', 400));
  }

  // Check enrollment
  const enrollment = await prisma.enrollment.findFirst({
    where: { courseId, userId }
  });

  if (!enrollment) {
    return next(new AppError('You must be enrolled to leave a review', 403));
  }

  const review = await prisma.review.upsert({
    where: {
      userId_courseId: {
        userId,
        courseId
      }
    },
    update: {
      rating: Number(rating),
      comment
    },
    create: {
      userId,
      courseId,
      rating: Number(rating),
      comment
    }
  });

  res.status(200).json({
    status: 'success',
    data: { review }
  });
});

// @desc    Get reviews for a course
// @route   GET /api/reviews/:courseId
// @access  Public
exports.getCourseReviews = catchAsync(async (req, res, next) => {
  const courseId = req.params.courseId;
  const reviews = await prisma.review.findMany({
    where: { courseId },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.status(200).json({
    status: 'success',
    data: { reviews }
  });
});
