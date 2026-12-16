const prisma = require('../config/db');
const sendEmail = require('../utils/emailService');
const cacheManager = require('../utils/cacheManager');

const formatCourse = (c) => ({
  _id: c.id,
  id: c.id,
  title: c.title,
  description: c.description,
  subtitle: c.subtitle || '',
  image: c.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80',
  price: c.price,
  level: c.level || 'All Levels',
  duration: c.duration || 'Self-paced',
  category: c.category || 'Web Engineering',
  learningOutcomes: c.learningOutcomes || [],
  features: ['Lifetime Access', 'Verifiable Certificate', 'Community Access'],
  isPublished: c.isPublished || false,
  coach: c.coach,
  sections: (c.sections || []).map(s => ({
    id: s.id,
    _id: s.id,
    title: s.title,
    orderIndex: s.orderIndex,
    lectures: (s.lectures || []).map(l => ({
      id: l.id,
      _id: l.id,
      title: l.title,
      type: l.type,
      content: l.content,
      description: l.description,
      orderIndex: l.orderIndex,
      isPublished: l.isPublished,
      videoMetadata: l.videoMetadata,
      quizQuestions: l.quizQuestions,
      attachments: l.attachments
    }))
  }))
});

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
exports.getCourses = async (req, res) => {
  try {
    const cacheKey = req.query.published === 'true' ? 'courses_published' : 'courses_all';
    
    // Check Cache
    const cachedData = await cacheManager.getCache(cacheKey);
    if (cachedData) {
      return res.status(200).json({ status: 'success', data: { courses: cachedData }, source: 'cache' });
    }

    const courses = await prisma.course.findMany({
      include: {
        coach: { select: { id: true, name: true, email: true, role: true } },
        sections: { 
          orderBy: { orderIndex: 'asc' },
          include: { 
            lectures: {
              orderBy: { orderIndex: 'asc' },
              include: { videoMetadata: true, quizQuestions: { include: { options: true } }, attachments: true }
            } 
          } 
        }
      }
    });

    // If query has ?published=true, filter them (useful for public pages)
    const filteredCourses = req.query.published === 'true' 
      ? courses.filter(c => c.isPublished) 
      : courses;

    const formattedCourses = filteredCourses.map(formatCourse);
    
    // Set Cache
    await cacheManager.setCache(cacheKey, formattedCourses, 1800); // cache for 30 minutes

    res.status(200).json({ status: 'success', data: { courses: formattedCourses } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch courses', error: err.message });
  }
};

// @desc    Get course by ID
// @route   GET /api/courses/:id
// @access  Public
exports.getCourseById = async (req, res) => {
  try {
    const cacheKey = `course_${req.params.id}`;
    
    // Check Cache
    const cachedData = await cacheManager.getCache(cacheKey);
    if (cachedData) {
      return res.status(200).json({ status: 'success', data: { course: cachedData }, source: 'cache' });
    }

    const course = await prisma.course.findUnique({
      where: { id: req.params.id },
      include: {
        coach: { select: { id: true, name: true, email: true, role: true } },
        sections: { 
          orderBy: { orderIndex: 'asc' },
          include: { 
            lectures: {
              orderBy: { orderIndex: 'asc' },
              include: { videoMetadata: true, quizQuestions: { include: { options: true } }, attachments: true }
            } 
          } 
        }
      }
    });

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const formattedCourse = formatCourse(course);
    
    // Set Cache
    await cacheManager.setCache(cacheKey, formattedCourse, 1800); // cache for 30 minutes

    res.status(200).json({ status: 'success', data: { course: formattedCourse } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch course', error: err.message });
  }
};

// @desc    Create a new course (Instructor/Admin)
// @route   POST /api/courses
// @access  Private (Admin, Coach)
exports.createCourse = async (req, res) => {
  try {
    const { title, subtitle, description, thumbnail, price, category, level, duration, learningOutcomes } = req.body;
    
    // The coachId is derived from the authenticated user
    const course = await prisma.course.create({
      data: {
        title,
        subtitle: subtitle || null,
        description: description || '',
        thumbnail: thumbnail || '',
        price: price ? Number(price) : 0,
        category: category || null,
        level: level || 'All Levels',
        duration: duration || 'Self-paced',
        learningOutcomes: learningOutcomes || [],
        coachId: req.user.id,
        isPublished: false
      }
    });
    
    // Clear course caches
    await cacheManager.clearCache('courses_*');

    res.status(201).json({ status: 'success', data: { course } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create course', error: err.message });
  }
};

// @desc    Enroll a student into a course
// @route   POST /api/courses/:id/enroll
// @access  Private (Student)
exports.enrollInCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const userId = req.user.id;

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const enrollmentExists = await prisma.enrollment.findFirst({
      where: { userId, courseId }
    });

    if (enrollmentExists) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }

    const enrollment = await prisma.enrollment.create({
      data: { userId, courseId }
    });

    // Send Welcome Email
    try {
      await sendEmail({
        email: req.user.email,
        subject: `Welcome to ${course.title}!`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8fafc; padding: 40px; border-radius: 12px;">
            <h2 style="color: #1e293b;">Welcome to the Academy!</h2>
            <p style="color: #334155; font-size: 16px; line-height: 1.5;">
              Hi ${req.user.name.split(' ')[0]},<br><br>
              You have successfully enrolled in <strong>${course.title}</strong>! We are thrilled to have you on board.
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="http://localhost:5173/#student-dashboard" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                Go to Dashboard
              </a>
            </div>
            <p style="color: #64748b; font-size: 14px;">
              Get ready to level up your skills. If you have any questions, our support team is here to help.<br><br>
              Best,<br>
              The GHDcodes Team
            </p>
          </div>
        `
      });
    } catch (emailErr) {
      console.log("Email sending failed for enrollment, but enrollment was successful.");
    }

    res.status(201).json({ status: 'success', message: 'Successfully enrolled', data: { enrollment } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to enroll', error: err.message });
  }
};

// @desc    Create a module for a course
// @route   POST /api/courses/:courseId/modules
// @access  Private (Admin, Coach)
exports.createModule = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const { title } = req.body;

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (course.coachId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to modify this course' });
    }

    const moduleData = await prisma.module.create({
      data: { title: title || 'New Module', courseId }
    });

    res.status(201).json({ status: 'success', data: { module: moduleData } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create module', error: err.message });
  }
};

// @desc    Create a lesson inside a module
// @route   POST /api/courses/modules/:moduleId/lessons
// @access  Private (Admin, Coach)
exports.createLesson = async (req, res) => {
  try {
    const moduleId = req.params.moduleId;
    const { title, content, videoUrl, bunnyVideoId, duration, quizData, flashCards, summary, documents } = req.body;

    const moduleRecord = await prisma.module.findUnique({ 
      where: { id: moduleId },
      include: { course: true }
    });

    if (!moduleRecord) return res.status(404).json({ message: 'Module not found' });

    if (moduleRecord.course.coachId !== req.user.id && moduleRecord.course.coachId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const lesson = await prisma.lesson.create({
      data: { 
        title: title || 'New Lesson', 
        videoUrl: videoUrl || content || 'https://cdn.ghdcodes.com/lessons/placeholder.mp4', 
        bunnyVideoId: bunnyVideoId || null,
        duration: duration ? Number(duration) : 10,
        quizData: quizData || null,
        flashCards: flashCards || null,
        summary: summary || null,
        documents: documents || null,
        moduleId 
      }
    });

    res.status(201).json({ status: 'success', data: { lesson } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create lesson', error: err.message });
  }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private (Admin, Coach)
exports.updateCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const { title, subtitle, description, thumbnail, price, isPublished, category, level, duration, learningOutcomes } = req.body;

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (course.coachId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (subtitle !== undefined) updateData.subtitle = subtitle;
    if (description !== undefined) updateData.description = description;
    if (thumbnail !== undefined) updateData.thumbnail = thumbnail;
    if (price !== undefined) updateData.price = Number(price);
    if (isPublished !== undefined) updateData.isPublished = isPublished;
    if (category !== undefined) updateData.category = category;
    if (level !== undefined) updateData.level = level;
    if (duration !== undefined) updateData.duration = duration;
    if (learningOutcomes !== undefined) updateData.learningOutcomes = learningOutcomes;

    const updated = await prisma.course.update({
      where: { id: courseId },
      data: updateData
    });

    // Note: Curriculum building (sections/lectures) should be handled via curriculumController.
    // We remove the old nested modules update logic here to prevent conflicts.

    // Clear caches
    await cacheManager.clearCache('courses_*');
    await cacheManager.clearCache(`course_${courseId}`);

    res.status(200).json({ status: 'success', data: { course: updated } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update course', error: err.message });
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private (Admin)
exports.deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;

    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only admins can delete courses completely' });
    }

    // Prisma cascades deletes manually
    await prisma.lecture.deleteMany({ where: { section: { courseId } } });
    await prisma.section.deleteMany({ where: { courseId } });
    await prisma.enrollment.deleteMany({ where: { courseId } });
    
    await prisma.course.delete({ where: { id: courseId } });

    res.status(204).json({ status: 'success', data: null });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete course', error: err.message });
  }
};

// @desc    Search global courses by keyword
// @route   GET /api/courses/search?q=keyword
// @access  Private
exports.searchCourses = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(200).json({ status: 'success', courses: [] });
    }

    const courses = await prisma.course.findMany({
      where: {
        isPublished: true,
        title: {
          contains: q
        }
      },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lectures: {
              orderBy: { orderIndex: 'asc' }
            }
          }
        }
      },
      take: 10
    });

    // Map `sections` -> `modules` to match frontend GeneratedCourse expectations
    const formattedCourses = courses.map(c => ({
      id: c.id,
      topic: c.title,
      title: c.title,
      fullContent: {
        courseTitle: c.title,
        modules: c.sections.map(s => ({
          title: s.title,
          lessons: s.lectures.map(l => ({
            title: l.title,
            type: l.type
          }))
        }))
      }
    }));

    res.status(200).json({ status: 'success', courses: formattedCourses });
  } catch (err) {
    res.status(500).json({ message: 'Failed to search courses', error: err.message });
  }
};

// @desc    Request a new course
// @route   POST /api/courses/request
// @access  Private
exports.requestCourse = async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) {
      return res.status(400).json({ message: 'Topic is required' });
    }

    const request = await prisma.courseRequest.create({
      data: {
        title: topic,
        category: 'Student Request',
        votes: 1
      }
    });

    res.status(201).json({ status: 'success', request });
  } catch (err) {
    res.status(500).json({ message: 'Failed to request course', error: err.message });
  }
};
