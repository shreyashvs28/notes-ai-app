const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadToNote, deleteAttachment } = require('../controllers/upload.controller');
const { protect } = require('../middleware/auth.middleware');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'text/plain'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed. Use images, PDF, or text files.'));
    }
  }
});

router.use(protect);

router.post('/note/:noteId', upload.single('file'), uploadToNote);
router.delete('/note/:noteId/attachment/:publicId', deleteAttachment);

module.exports = router;
