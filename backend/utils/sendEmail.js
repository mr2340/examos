const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // 1. Create a transporter
  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: process.env.MAIL_PORT || 465,
    secure: process.env.MAIL_ENCRYPTION === 'ssl' || process.env.MAIL_PORT === '465',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  // 2. Define the email options
  const mailOptions = {
    from: `${process.env.MAIL_FROM_NAME || 'GHD Academy'} <${process.env.MAIL_FROM_EMAIL || process.env.MAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || undefined,
  };

  // 3. Actually send the email
  try {
    await transporter.sendMail(mailOptions);
    console.log(`[Email] Successfully sent email to ${options.email}: ${options.subject}`);
  } catch (error) {
    console.error(`[Email] Failed to send email to ${options.email}:`, error.message);
  }
};

module.exports = sendEmail;
