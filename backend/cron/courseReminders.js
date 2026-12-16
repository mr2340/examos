const prisma = require('../config/db');
const sendEmail = require('../utils/sendEmail');
const { courseReminderEmail } = require('../utils/emailTemplates');
const { notifyUser } = require('../utils/socketManager');

// Helper to determine if the day matches
const matchesToday = (daysArray) => {
  if (!daysArray || !Array.isArray(daysArray) || daysArray.length === 0) return true;
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const today = daysOfWeek[new Date().getDay()];
  return daysArray.includes(today);
};

// Start the reminder worker using built-in setInterval (no external packages)
exports.initCourseReminders = () => {
  console.log('[Cron] Initializing AI Course Reminders (checking every 60s)...');

  setInterval(async () => {
    try {
      const now = new Date();
      const currentHour   = String(now.getHours()).padStart(2, '0');
      const currentMinute = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentHour}:${currentMinute}`;

      // Find courses whose scheduleTime matches the current minute
      const courses = await prisma.generatedCourse.findMany({
        where: {
          scheduleTime: currentTimeStr,
          OR: [
            { lastReminderSent: null },
            { lastReminderSent: { lt: new Date(now.getTime() - 55000) } }
          ]
        },
        include: { user: true, steps: true }
      });

      for (const course of courses) {
        // For weekly schedules, check if today is a selected day
        if (course.scheduleFrequency === 'weekly') {
          const days = Array.isArray(course.scheduleDays) ? course.scheduleDays : [];
          if (!matchesToday(days)) continue;
        }

        // Calculate progress
        const totalSteps     = course.steps.length;
        const completedSteps = course.steps.filter(s => s.isCompleted).length;
        const progressPct    = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

        // Skip fully completed courses
        if (progressPct >= 100) continue;

        console.log(`[Cron] Reminder → ${course.user.email} | Course: "${course.topic}" | Progress: ${progressPct}%`);

        // Mark as sent to prevent duplicate sends within same minute
        await prisma.generatedCourse.update({
          where: { id: course.id },
          data: { lastReminderSent: now }
        });

        // 1. Email Reminder
        sendEmail({
          email: course.user.email,
          subject: `⏰ Time to learn: ${course.topic}`,
          message: `Hi ${course.user.name}, you are ${progressPct}% done with "${course.topic}". Keep going!`,
          html: courseReminderEmail(course.user.name, course.topic, progressPct)
        }).catch(err => console.error('[Cron] Email send error:', err));

        // 2. Real-time In-App notification via WebSocket
        notifyUser(course.userId, 'course_reminder', {
          topic:   course.topic,
          courseId: course.id,
          message: `⏰ Scheduled reminder: Continue your course on "${course.topic}" — ${progressPct}% complete!`
        });
      }
    } catch (err) {
      console.error('[Cron] Reminder check error:', err.message);
    }
  }, 60 * 1000); // Run every 60 seconds
};
