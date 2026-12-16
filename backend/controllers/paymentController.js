const prisma = require('../config/db');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// Utility for making requests to Paystack API
const paystackApi = async (endpoint, method = 'GET', body = null) => {
  const options = {
    method,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json'
    }
  };
  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`https://api.paystack.co${endpoint}`, options);
  return response.json();
};

// @desc    Initialize a payment for a course
// @route   POST /api/payments/initialize-course
// @access  Private (Student)
exports.initializeCoursePayment = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;
    const userEmail = req.user.email;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { coach: true }
    });

    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Payload for Paystack
    const payload = {
      email: userEmail,
      amount: Math.round(course.price * 100), // Paystack uses kobo/cents
      metadata: {
        type: 'COURSE_PURCHASE',
        courseId: course.id,
        userId: userId
      }
    };

    // If the coach has a subaccount registered, we route the split automatically!
    if (course.coach && course.coach.subaccount_code) {
      payload.subaccount = course.coach.subaccount_code;
      // You can define a flat split or transaction charge here depending on the platform cut logic.
      payload.transaction_charge = Math.round((course.price * 100) * 0.10); // Example: platform takes 10%
    }

    const paystackRes = await paystackApi('/transaction/initialize', 'POST', payload);

    if (!paystackRes.status) {
      return res.status(400).json({ message: 'Payment initialization failed', error: paystackRes.message });
    }

    res.status(200).json({ status: 'success', data: paystackRes.data });
  } catch (err) {
    console.error('Payment Error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.simulatedCartCheckout = async (req, res) => {
  try {
    const { courseIds } = req.body;
    const userId = req.user.id;

    if (!courseIds || courseIds.length === 0) {
      return res.status(400).json({ message: 'No courses provided' });
    }

    // Give some XP for purchasing
    const xpReward = courseIds.length * 50;

    // Create enrollments
    const enrollments = courseIds.map(courseId => ({
      userId,
      courseId
    }));

    // Skip duplicates if any
    for (const en of enrollments) {
      const exists = await prisma.enrollment.findFirst({
        where: { userId: en.userId, courseId: en.courseId }
      });
      if (!exists) {
        await prisma.enrollment.create({ data: en });
      }
    }

    // Update user XP
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const newXp = (user.xp || 0) + xpReward;
    const newLevel = Math.floor(newXp / 1000) + 1;
    await prisma.user.update({
      where: { id: userId },
      data: { xp: newXp, level: newLevel }
    });

    if (newLevel > (user.level || 1)) {
      const { levelUpEmail } = require('../utils/emailTemplates');
      sendEmail({
        email: user.email,
        subject: `🎉 Level Up! You are now Level ${newLevel}`,
        message: `Hi ${user.name},\n\nCongratulations! You've reached Level ${newLevel} and earned ${xpReward} XP. Keep up the great work!`,
        html: levelUpEmail(user.name, newLevel, xpReward)
      }).catch(err => console.error('Failed to send gamification email:', err));
    }

    res.status(200).json({ status: 'success', message: 'Checkout simulated successfully!', xpAwarded: xpReward });
  } catch (err) {
    console.error('Checkout Error:', err);
    res.status(500).json({ message: 'Checkout failed', error: err.message });
  }
};

// @desc    Paystack Webhook Endpoint for verifying transactions
// @route   POST /api/payments/webhook
// @access  Public
exports.paystackWebhook = async (req, res) => {
  try {
    // 1. Verify the signature to ensure it actually came from Paystack
    const hash = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
                       .update(req.rawBody)
                       .digest('hex');

    if (hash !== req.headers['x-paystack-signature']) {
      return res.status(401).send('Invalid signature');
    }

    const event = JSON.parse(req.rawBody.toString());

    // 2. Handle successful transactions
    if (event.event === 'charge.success') {
      const { metadata, status } = event.data;

      if (status === 'success' && metadata) {
        if (metadata.type === 'COURSE_PURCHASE') {
          // Grant course access by creating an Enrollment
          await prisma.enrollment.create({
            data: {
              userId: metadata.userId,
              courseId: metadata.courseId
            }
          });
          console.log(`✅ Successfully enrolled User ${metadata.userId} in Course ${metadata.courseId}`);
          
          // Send Course Purchase Receipt Email
          const user = await prisma.user.findUnique({ where: { id: metadata.userId } });
          const course = await prisma.course.findUnique({ where: { id: metadata.courseId } });
          if (user && course) {
            const { enrollmentEmail } = require('../utils/emailTemplates');
            sendEmail({
              email: user.email,
              subject: '🎓 Course Enrollment Confirmed!',
              message: `Hi ${user.name},\n\nThank you for purchasing "${course.title}". You can now access your course from your dashboard.`,
              html: enrollmentEmail(user.name, course.title)
            }).catch(err => console.error('Failed to send enrollment email:', err));
          }
        }
        
        if (metadata.type === 'INVOICE_PAYMENT') {
          // Update Agency Invoice status
          const invoice = await prisma.invoice.update({
            where: { id: metadata.invoiceId },
            data: { status: 'PAID' },
            include: { lead: true }
          });
          console.log(`✅ Successfully marked Invoice ${metadata.invoiceId} as PAID`);

          // Send Invoice Receipt Email
          if (invoice.lead && invoice.lead.email) {
            const { invoicePaidEmail } = require('../utils/emailTemplates');
            sendEmail({
              email: invoice.lead.email,
              subject: '🧾 Payment Received - Thank You!',
              message: `Hi ${invoice.lead.name},\n\nWe have successfully received your payment for Invoice #${invoice.id}. Thank you for your business!`,
              html: invoicePaidEmail(invoice.lead.name, invoice.id)
            }).catch(err => console.error('Failed to send invoice email:', err));
          }
        }
      }
    }

    // Always return 200 OK to acknowledge receipt to Paystack
    res.status(200).send('Webhook Received');
  } catch (err) {
    console.error('Webhook Error:', err);
    res.status(500).send('Webhook processing failed');
  }
};
