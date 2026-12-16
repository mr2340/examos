const multer = require('multer');
const path = require('path');
const fs = require('fs');

let storage;

if (false) {
  // Cloudinary is disabled locally because it was throwing 401 Unauthorized errors
  const cloudinary = require('cloudinary').v2;
  const { CloudinaryStorage } = require('multer-storage-cloudinary');

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'ghdcodes_academy',
      resource_type: 'auto'
    },
  });
  console.log('☁️ File Uploads configured via Cloudinary storage.');
} else {
  // Fallback to local disk storage
  const uploadDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });
  console.log('📁 File Uploads configured via local disk storage fallback at: backend/uploads');
}

const upload = multer({ storage: storage });

module.exports = upload;
