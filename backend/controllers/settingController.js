const prisma = require('../config/db');
const catchAsync = require('../utils/catchAsync');

// Default initial configurations
const DEFAULT_SETTINGS = [
  // General Configuration
  { key: 'academy_name', value: 'GHDcodes Academy', category: 'general' },
  { key: 'contact_email', value: 'support@ghdcodes.com', category: 'general' },
  { key: 'system_currency', value: 'NGN', category: 'general' },
  { key: 'maintenance_mode', value: 'false', category: 'general' },

  // Payments / Paystack Configuration
  { key: 'paystack_public_key', value: '', category: 'payments' },
  { key: 'paystack_secret_key', value: '', category: 'payments' },
  { key: 'allow_installments', value: 'true', category: 'payments' },

  // Access & Security Configuration
  { key: 'allow_registration', value: 'true', category: 'security' },
  { key: 'session_timeout', value: '120', category: 'security' }, // minutes
  { key: 'require_2fa', value: 'false', category: 'security' },

  // Integration Configuration
  { key: 'cloudinary_cloud_name', value: 'ghdcodes-cdn', category: 'integrations' },
  { key: 'cloudinary_preset', value: 'ghd_academy_presets', category: 'integrations' },
  { key: 'smtp_host', value: 'smtp.mailgun.org', category: 'integrations' },
  { key: 'smtp_port', value: '587', category: 'integrations' },
  { key: 'smtp_user', value: 'postmaster@ghdcodes.com', category: 'integrations' },
  { key: 'smtp_pass', value: '****************************', category: 'integrations' }
];

const parseVal = (v) => {
  if (v === 'true') return true;
  if (v === 'false') return false;
  return v;
};

// @desc    Get all system settings
// @route   GET /api/settings
// @access  Private/Admin
exports.getSettings = catchAsync(async (req, res, next) => {
  let settings = await prisma.setting.findMany();

  // If no settings exist in DB yet, seed the defaults
  if (settings.length === 0) {
    for (const def of DEFAULT_SETTINGS) {
      await prisma.setting.create({
        data: {
          key: def.key,
          value: def.value,
          category: def.category
        }
      });
    }
    settings = await prisma.setting.findMany();
  }

  // Format as a simple key-value dictionary for easy frontend parsing
  const settingsDict = {};
  settings.forEach(s => {
    settingsDict[s.key] = parseVal(s.value);
  });

  res.status(200).json({
    status: 'success',
    data: settingsDict
  });
});

// @desc    Update system settings in bulk
// @route   POST /api/settings
// @access  Private/Admin
exports.updateSettings = catchAsync(async (req, res, next) => {
  const updates = req.body; // Expects dictionary: { key: value }

  for (const [key, value] of Object.entries(updates)) {
    const existing = await prisma.setting.findUnique({ where: { key } });
    if (existing) {
      await prisma.setting.update({
        where: { id: existing.id },
        data: { value: String(value) }
      });
    } else {
      await prisma.setting.create({
        data: { key, value: String(value) }
      });
    }
  }

  const allSettings = await prisma.setting.findMany();
  const settingsDict = {};
  allSettings.forEach(s => {
    settingsDict[s.key] = parseVal(s.value);
  });

  res.status(200).json({
    status: 'success',
    message: 'System configuration hot-reloaded successfully',
    data: settingsDict
  });
});
