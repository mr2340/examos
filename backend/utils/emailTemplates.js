// Email template generator for modern HTML emails

const getBaseTemplate = (title, content, buttonConfig = null) => {
  const logoUrl = "https://i.ibb.co/3WpBwP2/ghd-logo-placeholder.png"; // Placeholder logo
  
  const buttonHtml = buttonConfig ? `
    <div style="text-align: center; margin: 30px 0;">
      <a href="${buttonConfig.url}" style="background-color: #7C3AED; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block; box-shadow: 0 4px 6px -1px rgba(124, 58, 237, 0.2);">
        ${buttonConfig.text}
      </a>
    </div>
  ` : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap');
        body {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #f5f3ff;
          color: #1f2937;
          line-height: 1.6;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background-color: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
        }
        .header {
          background: linear-gradient(135deg, #100922 0%, #2a1b54 100%);
          padding: 30px 20px;
          text-align: center;
        }
        .header h1 {
          color: #ffffff;
          margin: 0;
          font-size: 24px;
          letter-spacing: -0.5px;
        }
        .logo {
          font-size: 28px;
          font-weight: 800;
          color: #fff;
          margin-bottom: 10px;
          display: inline-block;
          background: linear-gradient(135deg, #a855f7 0%, #d946ef 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .content {
          padding: 30px 40px;
        }
        .footer {
          background-color: #f9fafb;
          padding: 20px;
          text-align: center;
          font-size: 12px;
          color: #6b7280;
          border-top: 1px solid #f3f4f6;
        }
        .footer a {
          color: #7C3AED;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">GHD Academy</div>
          <h1>${title}</h1>
        </div>
        <div class="content">
          ${content}
          ${buttonHtml}
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} GHDcodes Academy. All rights reserved.</p>
          <p>You received this email because you are registered on GHD Academy.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = {
  verificationEmail: (name, otpCode) => getBaseTemplate(
    'Verify your email address ✉️',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>Please use the following 6-digit code to verify your email address. It will expire in 15 minutes.</p>
      <div style="background-color: #f3f4f6; border: 2px dashed #d1d5db; padding: 20px; border-radius: 12px; font-size: 32px; font-weight: 800; text-align: center; letter-spacing: 8px; margin: 30px 0; color: #4f46e5;">
        ${otpCode}
      </div>
      <p>If you didn't create an account with GHD Academy, you can safely ignore this email.</p>
    `
  ),

  welcomeEmail: (name) => getBaseTemplate(
    'Welcome to GHD Academy! 🚀',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>We are absolutely thrilled to welcome you to the GHD Academy developer community. You've just taken a massive step toward leveling up your software engineering career.</p>
      
      <p>GHD Academy is not just a learning platform—it's a comprehensive ecosystem designed to take you from a beginner to an industry-ready engineer. Here is everything you can do in your new portal:</p>
      
      <div style="background-color: #fdf4ff; border-left: 4px solid #d946ef; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0;">
        <h3 style="margin-top: 0; color: #86198f;">📚 High-Quality Video Courses</h3>
        <p style="margin-bottom: 0;">Access our expertly crafted curriculum covering everything from UI/UX to advanced backend engineering. Learn at your own pace through structured video lessons, interactive quizzes, and practical assignments.</p>
      </div>

      <div style="background-color: #f3e8ff; border-left: 4px solid #9333ea; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0;">
        <h3 style="margin-top: 0; color: #5b21b6;">🤖 Personalized AI Tutor</h3>
        <p style="margin-bottom: 0;">Want to learn a highly specific framework? Ask our AI Tutor to compile a brand-new, customized syllabus just for you. It generates the course instantly, complete with modules and quizzes.</p>
      </div>

      <div style="background-color: #e0e7ff; border-left: 4px solid #4f46e5; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0;">
        <h3 style="margin-top: 0; color: #3730a3;">💻 Code Lab Sandbox & AI Reviewer</h3>
        <p style="margin-bottom: 0;">Write and execute code directly in your browser. Stuck on a bug? Submit your scripts to our AI Project Reviewer, which acts like a Senior Engineer, automatically reviewing your code for architecture, security, and best practices.</p>
      </div>

      <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0;">
        <h3 style="margin-top: 0; color: #b45309;">🏆 Gamified Learning</h3>
        <p style="margin-bottom: 0;">Earn XP for every lesson you complete, every quiz you pass, and every code snippet you successfully compile. Level up your profile and maintain your daily learning streak to unlock exclusive achievements.</p>
      </div>

      <p>Your journey starts today. Head over to your student dashboard to set up your profile and enroll in your first Pathway!</p>
    `,
    { text: 'Go to Dashboard', url: 'http://localhost:5173/#dashboard' }
  ),

  forgotPasswordEmail: (name, resetUrl) => getBaseTemplate(
    'Password Reset Request 🔐',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>We received a request to reset your password for your GHD Academy account.</p>
      <p>This link is valid for <strong>10 minutes</strong>. If you did not make this request, you can safely ignore this email.</p>
    `,
    { text: 'Reset Password', url: resetUrl }
  ),

  passwordChangedEmail: (name) => getBaseTemplate(
    'Security Alert: Password Changed 🔒',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>Your GHD Academy password was just updated successfully.</p>
      <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0;">
        If you made this change, you can safely ignore this email. If you <strong>did not</strong> authorize this change, please contact our support team immediately.
      </div>
    `
  ),

  courseGeneratedEmail: (name, topic) => getBaseTemplate(
    'AI Course Ready! 🧠',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>Great news! Your custom AI-generated course on <strong>"${topic}"</strong> is fully compiled and ready.</p>
      <p>Head over to your Pathways Catalogue to start learning and earning XP.</p>
    `,
    { text: 'Start Learning', url: 'http://localhost:5173/#dashboard' }
  ),

  codeReviewEmail: (name, fileName, prLink) => getBaseTemplate(
    'Code Review Complete! 💻',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>The AI Project Reviewer has finished analyzing your code submission for <strong>${fileName}</strong>.</p>
      <p>We've found some interesting optimizations and left comments directly on your Pull Request!</p>
    `,
    { text: 'View Review', url: prLink }
  ),

  enrollmentEmail: (name, courseTitle) => getBaseTemplate(
    'Enrollment Confirmed! 🎓',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>Thank you for your purchase. You are now officially enrolled in <strong>${courseTitle}</strong>.</p>
      <p>Your syllabus and interactive sandbox are ready. Head over to your portal to begin your journey!</p>
    `,
    { text: 'Access Course', url: 'http://localhost:5173/#dashboard' }
  ),

  invoicePaidEmail: (name, invoiceId) => getBaseTemplate(
    'Payment Received! 🧾',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>We have successfully processed your payment for Invoice <strong>#${invoiceId}</strong>.</p>
      <p>Thank you for choosing GHD Agency. A detailed receipt is available in your client portal.</p>
    `
  ),

  levelUpEmail: (name, newLevel, xpReward) => getBaseTemplate(
    'Level Up! 🎉',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <div style="text-align: center; margin: 30px 0;">
        <div style="font-size: 64px; font-weight: 800; color: #7C3AED; line-height: 1;">${newLevel}</div>
        <div style="font-size: 14px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 2px;">New Level Reached</div>
      </div>
      <p style="text-align: center;">Congratulations! You just earned <strong>${xpReward} XP</strong>.</p>
      <p style="text-align: center;">Keep grinding, unlocking achievements, and dominating the leaderboard!</p>
    `
  ),

  courseRequestEmail: (name, title) => getBaseTemplate(
    'Request Logged! 📬',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>We've successfully added your course request to the community board: <strong>${title}</strong></p>
      <p>Other students can now upvote your idea. If it gets enough traction, our AI or human coaches will build it out!</p>
    `
  ),

  onboardingCompleteEmail: (name, skillLevel, goals, style, time, bio) => getBaseTemplate(
    'Your Developer Profile is Ready! 🎯',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>Thank you for completing your onboarding. The GHD AI Tutor has now adapted its neural pathways to perfectly match your engineering profile.</p>
      
      <div style="background-color: #f3e8ff; border-left: 4px solid #9333ea; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0;">
        <h3 style="margin-top: 0; color: #5b21b6;">Your Custom Learning Profile</h3>
        <ul style="margin-bottom: 0;">
          <li><strong>Skill Level:</strong> ${skillLevel}</li>
          <li><strong>Learning Goals:</strong> ${goals.join(', ')}</li>
          <li><strong>Learning Style:</strong> ${style}</li>
          <li><strong>Time Commitment:</strong> ${time}</li>
        </ul>
      </div>
      
      <p><strong>Your Career Goal:</strong> "${bio}"</p>
      <p>Your journey starts today. Head over to your student dashboard to start knocking out your goals!</p>
    `,
    { text: 'Start Learning', url: 'http://localhost:5173/#dashboard' }
  ),

  courseReminderEmail: (name, courseTitle, progressPercentage) => getBaseTemplate(
    '⏰ Time for your AI Course! 📚',
    `
      <p style="font-size: 16px; font-weight: 600;">Hi ${name},</p>
      <p>This is your scheduled reminder to continue learning your custom AI-generated course: <strong>${courseTitle}</strong></p>
      
      <div style="background-color: #f3e8ff; border-left: 4px solid #9333ea; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0;">
        <h3 style="margin-top: 0; color: #5b21b6;">Your Progress</h3>
        <p style="font-size: 24px; font-weight: 800; color: #7C3AED; margin: 0;">${progressPercentage}% Completed</p>
      </div>
      
      <p>Consistency is the key to mastery. Jump back into the AI Classroom to knock out your next lesson!</p>
    `,
    { text: 'Resume Course', url: 'http://localhost:5173/#dashboard' }
  )
};
