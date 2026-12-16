const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create a transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
    port: process.env.EMAIL_PORT || 2525,
    auth: {
      user: process.env.EMAIL_USERNAME || '',
      pass: process.env.EMAIL_PASSWORD || ''
    }
  });

  // Define the email options
  const mailOptions = {
    from: 'GHDcodes Academy <hello@ghdcodes.com>',
    to: options.email,
    subject: options.subject,
    html: options.html,
    text: options.message
  };

  // Actually send the email
  // If credentials fail, we'll catch it and log for MVP
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email successfully sent to ${options.email}`);
  } catch (error) {
    console.error('Error sending email:', error.message);
    // Log the email content to console for local testing if SMTP fails
    console.log('--- EMAIL CONTENT FALLBACK ---');
    console.log('TO:', options.email);
    console.log('SUBJECT:', options.subject);
    console.log('HTML:', options.html);
    console.log('------------------------------');
  }
};

module.exports = sendEmail;
