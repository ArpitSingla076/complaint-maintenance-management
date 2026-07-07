const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();

// Browsers don't always send a recognizable mimetype for HEIC/HEIF (iPhone photos) -
// some send 'image/heic', others send 'application/octet-stream'. So we check both
// mimetype AND file extension to decide whether to accept the file.
const ALLOWED_MIMETYPES = [
  'image/jpeg',
  'image/png',
  'image/jpg',
  'image/webp',
  'image/heic',
  'image/heif',
];
const ALLOWED_EXTENSIONS = ['.jpeg', '.jpg', '.png', '.webp', '.heic', '.heif'];

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimetypeOk = ALLOWED_MIMETYPES.includes(file.mimetype);
  const extensionOk = ALLOWED_EXTENSIONS.includes(ext);

  if (mimetypeOk || extensionOk) {
    cb(null, true);
  } else {
    const err = new Error(
      'Unsupported image format. Please upload JPEG, PNG, WEBP, or HEIC (iPhone) photos.'
    );
    err.statusCode = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024, files: 5 }, // 8MB per file, max 5 files
});

module.exports = upload;

