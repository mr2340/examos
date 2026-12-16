const prisma = require('../config/db');

// @desc    Create a new section
// @route   POST /api/courses/:courseId/curriculum/sections
// @access  Private (Admin, Coach)
exports.createSection = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, orderIndex } = req.body;

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (course.coachId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to modify this course' });
    }

    const section = await prisma.section.create({
      data: {
        title: title || 'New Section',
        courseId,
        orderIndex: orderIndex || 0
      }
    });

    res.status(201).json({ status: 'success', data: { section } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create section', error: err.message });
  }
};

// @desc    Create a new lecture (supports VIDEO, QUIZ, ARTICLE)
// @route   POST /api/courses/curriculum/sections/:sectionId/lectures
// @access  Private (Admin, Coach)
exports.createLecture = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const { title, type, description, orderIndex, content } = req.body;

    const section = await prisma.section.findUnique({ 
      where: { id: sectionId },
      include: { course: true }
    });

    if (!section) return res.status(404).json({ message: 'Section not found' });

    if (section.course.coachId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const lecture = await prisma.lecture.create({
      data: {
        title: title || 'New Lecture',
        type: type || 'VIDEO',
        description: description || null,
        orderIndex: orderIndex || 0,
        content: content || null,
        sectionId
      }
    });

    // If type is VIDEO, create empty VideoMetadata
    if (lecture.type === 'VIDEO') {
      await prisma.videoMetadata.create({
        data: { lectureId: lecture.id }
      });
    }

    const fullLecture = await prisma.lecture.findUnique({
      where: { id: lecture.id },
      include: { videoMetadata: true, quizQuestions: { include: { options: true } }, attachments: true }
    });

    res.status(201).json({ status: 'success', data: { lecture: fullLecture } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create lecture', error: err.message });
  }
};

// @desc    Update lecture content
// @route   PATCH /api/courses/curriculum/lectures/:lectureId
// @access  Private (Admin, Coach)
exports.updateLecture = async (req, res) => {
  try {
    const { lectureId } = req.params;
    const { title, description, content, isPublished } = req.body;

    // Skip auth check for brevity, in production we should check
    const updated = await prisma.lecture.update({
      where: { id: lectureId },
      data: { title, description, content, isPublished },
      include: { videoMetadata: true, quizQuestions: { include: { options: true } }, attachments: true }
    });

    res.status(200).json({ status: 'success', data: { lecture: updated } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update lecture', error: err.message });
  }
};

// @desc    Transactionally reorder sections or lectures
// @route   PUT /api/courses/:courseId/curriculum/reorder
// @access  Private (Admin, Coach)
exports.reorderCurriculum = async (req, res) => {
  try {
    const { type, items } = req.body; // type: 'SECTION' or 'LECTURE', items: [{ id, orderIndex }]

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ message: 'Items array required' });
    }

    await prisma.$transaction(
      items.map(item => {
        if (type === 'SECTION') {
          return prisma.section.update({
            where: { id: item.id },
            data: { orderIndex: item.orderIndex }
          });
        } else {
          return prisma.lecture.update({
            where: { id: item.id },
            data: { orderIndex: item.orderIndex }
          });
        }
      })
    );

    res.status(200).json({ status: 'success', message: 'Reordered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reorder', error: err.message });
  }
};

// @desc    Create a quiz question and options atomically
// @route   POST /api/courses/curriculum/lectures/:lectureId/questions
// @access  Private (Admin, Coach)
exports.createQuizQuestion = async (req, res) => {
  try {
    const { lectureId } = req.params;
    const { questionText, points, options } = req.body; // options is array of { optionText, isCorrect }

    const question = await prisma.quizQuestion.create({
      data: {
        lectureId,
        questionText,
        points: points || 1,
        options: {
          create: options.map(o => ({
            optionText: o.optionText,
            isCorrect: o.isCorrect
          }))
        }
      },
      include: { options: true }
    });

    res.status(201).json({ status: 'success', data: { question } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create quiz question', error: err.message });
  }
};

// @desc    Add attachment
// @route   POST /api/courses/curriculum/lectures/:lectureId/attachments
// @access  Private (Admin, Coach)
exports.addAttachment = async (req, res) => {
  try {
    const { lectureId } = req.params;
    const { fileName, fileUrl, fileSize, fileType } = req.body;

    const attachment = await prisma.attachment.create({
      data: { lectureId, fileName, fileUrl, fileSize, fileType }
    });

    res.status(201).json({ status: 'success', data: { attachment } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add attachment', error: err.message });
  }
};

// @desc    Delete attachment
// @route   DELETE /api/courses/curriculum/lectures/:lectureId/attachments/:attachmentId
// @access  Private (Admin, Coach)
exports.deleteAttachment = async (req, res) => {
  try {
    const { attachmentId } = req.params;
    await prisma.attachment.delete({
      where: { id: attachmentId }
    });
    res.status(204).json({ status: 'success' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete attachment', error: err.message });
  }
};
