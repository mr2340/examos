const prisma = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone, country, state, city, referralSource } = req.body;

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        country,
        state,
        city,
        referralSource,
        role: role || 'STUDENT',
        otpCode,
        otpExpires,
        isVerified: false
      }
    });

    const sendEmail = require('../utils/sendEmail');
    const { verificationEmail } = require('../utils/emailTemplates');
    
    sendEmail({
      email: user.email,
      subject: '🚀 Verify your GHD Academy account',
      message: `Hi ${user.name},\n\nYour verification code is: ${otpCode}\n\nIt expires in 15 minutes.`,
      html: verificationEmail(user.name, otpCode)
    }).catch(err => console.error('Failed to send verification email:', err));

    res.status(201).json({
      status: 'success',
      message: 'Verification code sent to email',
      requiresVerification: true,
      data: {
        email: user.email
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
};

exports.checkEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      return res.status(200).json({ isAvailable: false, message: 'Email is already taken' });
    }
    return res.status(200).json({ isAvailable: true, message: 'Email is available' });
  } catch (err) {
    res.status(500).json({ message: 'Server error checking email', error: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { email, otpCode } = req.body;
    
    if (!email || !otpCode) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'User is already verified' });
    }

    if (user.otpCode !== otpCode || new Date() > user.otpExpires) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, otpCode: null, otpExpires: null }
    });

    const token = signToken(updatedUser.id);

    const { welcomeEmail } = require('../utils/emailTemplates');
    sendEmail({
      email: updatedUser.email,
      subject: '🚀 Welcome to GHD Academy!',
      message: `Hi ${updatedUser.name},\n\nWe are absolutely thrilled to have you join our developer community.\nYour interactive AI Tutor is ready.\n\nLog in to your portal to start your journey.`,
      html: welcomeEmail(updatedUser.name)
    }).catch(err => console.error('Failed to send welcome email:', err));

    res.status(200).json({
      status: 'success',
      token,
      data: {
        user: { id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, role: updatedUser.role, avatarUrl: updatedUser.avatarUrl }
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error verifying email', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }

    // Bypass verification for legacy users who were created before OTPs were introduced
    if (!user.isVerified && user.otpCode) {
      return res.status(401).json({ message: 'Please verify your email first', requiresVerification: true });
    }

    if (!user.password) {
      return res.status(401).json({ message: 'Please log in with Google or GitHub' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let newStreak = user.streak || 0;
    
    if (user.lastLoginDate) {
      const lastLogin = new Date(user.lastLoginDate);
      const lastLoginDay = new Date(lastLogin.getFullYear(), lastLogin.getMonth(), lastLogin.getDate());
      const diffTime = today - lastLoginDay;
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays === 1) {
        newStreak += 1;
      } else if (diffDays > 1) {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginDate: now, streak: newStreak }
    });

    const token = signToken(user.id);

    res.status(200).json({
      status: 'success',
      token,
      data: {
        user: { 
          id: updatedUser.id, 
          name: updatedUser.name, 
          email: updatedUser.email, 
          role: updatedUser.role, 
          avatarUrl: updatedUser.avatarUrl,
          streak: updatedUser.streak,
          xp: updatedUser.xp,
          githubUrl: updatedUser.githubUrl,
          linkedinUrl: updatedUser.linkedinUrl,
          onboardingCompleted: updatedUser.onboardingCompleted,
          learningGoals: updatedUser.learningGoals,
          skillLevel: updatedUser.skillLevel,
          bio: updatedUser.bio
        }
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in', error: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, subaccount_code: true, sandboxCode: true, avatarUrl: true, streak: true, xp: true, githubUrl: true, linkedinUrl: true, level: true, onboardingCompleted: true, learningGoals: true, skillLevel: true, bio: true }
    });
    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile', error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, avatarUrl, githubUrl, linkedinUrl, bio } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name && { name }),
        ...(avatarUrl !== undefined && { avatarUrl }),
        ...(githubUrl !== undefined && { githubUrl }),
        ...(linkedinUrl !== undefined && { linkedinUrl }),
        ...(bio !== undefined && { bio })
      },
      select: { id: true, name: true, email: true, role: true, avatarUrl: true, githubUrl: true, linkedinUrl: true, streak: true, xp: true, level: true, onboardingCompleted: true, learningGoals: true, skillLevel: true, bio: true }
    });
    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) {
    res.status(500).json({ message: 'Error updating profile', error: err.message });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Incorrect old password' });
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword }
    });
    
    // Security Alert Email
    const sendEmail = require('../utils/sendEmail');
    const { passwordChangedEmail } = require('../utils/emailTemplates');
    sendEmail({
      email: user.email,
      subject: '🔒 Security Alert: Your password was changed',
      message: `Hi ${user.name},\n\nYour GHD Academy password was recently updated. If you did not make this change, please contact support immediately.`,
      html: passwordChangedEmail(user.name)
    }).catch(err => console.error('Failed to send security alert:', err));

    res.status(200).json({ status: 'success', message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating password', error: err.message });
  }
};

const crypto = require('crypto');

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ message: 'There is no user with that email address.' });
    if (!user.password) return res.status(400).json({ message: 'This account uses Google or GitHub login.' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    await prisma.user.update({
      where: { email },
      data: {
        resetPasswordToken: resetTokenHash,
        resetPasswordExpires: new Date(Date.now() + 10 * 60 * 1000)
      }
    });

    const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const sendEmail = require('../utils/sendEmail');
    const { passwordResetEmail } = require('../utils/emailTemplates');
    
    sendEmail({
      email: user.email,
      subject: '🔑 Your password reset token (valid for 10 min)',
      message: `Forgot your password? Reset it here: ${resetURL}`,
      html: passwordResetEmail(user.name, resetURL)
    }).catch(err => console.error('Failed to send reset email:', err));

    res.status(200).json({ status: 'success', message: 'Token sent to email!' });
  } catch (err) {
    res.status(500).json({ message: 'Error sending reset email', error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { gt: new Date() }
      }
    });

    if (!user) return res.status(400).json({ message: 'Token is invalid or has expired' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null
      }
    });

    res.status(200).json({ status: 'success', message: 'Password reset successful. Please log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Error resetting password', error: err.message });
  }
};

exports.googleLogin = (req, res) => {
  const redirectUri = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/google/callback`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=profile email`;
  res.redirect(url);
};

exports.googleCallback = async (req, res) => {
  const { code } = req.query;
  try {
    const axios = require('axios');
    const redirectUri = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/google/callback`;
    
    const { data } = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri
    });

    const { data: profile } = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${data.access_token}` }
    });

    let user = await prisma.user.findUnique({ where: { email: profile.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: profile.email,
          name: profile.name,
          googleId: profile.id,
          avatarUrl: profile.picture,
          isVerified: true
        }
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { email: profile.email },
        data: { googleId: profile.id, isVerified: true }
      });
    }

    const token = signToken(user.id);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/?token=${token}#login`);
  } catch (err) {
    console.error('Google OAuth Error:', err.message);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/?error=oauth_failed#login`);
  }
};

exports.githubLogin = (req, res) => {
  const url = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=user:email`;
  res.redirect(url);
};

exports.githubCallback = async (req, res) => {
  const { code } = req.query;
  try {
    const axios = require('axios');
    const { data } = await axios.post('https://github.com/login/oauth/access_token', {
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code
    }, { headers: { Accept: 'application/json' } });

    const { data: profile } = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${data.access_token}` }
    });

    const { data: emails } = await axios.get('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${data.access_token}` }
    });
    const primaryEmail = emails.find(e => e.primary)?.email || profile.email;

    let user = await prisma.user.findUnique({ where: { email: primaryEmail } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: primaryEmail,
          name: profile.name || profile.login,
          githubId: profile.id.toString(),
          avatarUrl: profile.avatar_url,
          isVerified: true
        }
      });
    } else if (!user.githubId) {
      user = await prisma.user.update({
        where: { email: primaryEmail },
        data: { githubId: profile.id.toString(), isVerified: true }
      });
    }

    const token = signToken(user.id);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/?token=${token}#login`);
  } catch (err) {
    console.error('GitHub OAuth Error:', err.message);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/?error=oauth_failed#login`);
  }
};
