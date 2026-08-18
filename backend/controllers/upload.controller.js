const cloudinary = require('cloudinary').v2;
const Note = require('../models/Note.model');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// @desc    Upload file and attach to note
// @route   POST /api/upload/note/:noteId
// @access  Private
const uploadToNote = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided.' });
    }

    const note = await Note.findOne({ _id: req.params.noteId, userId: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found.' });

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `notes-ai/${req.user._id}`,
          resource_type: 'auto'
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    const attachment = {
      url: result.secure_url,
      publicId: result.public_id,
      name: req.file.originalname,
      type: req.file.mimetype,
      size: req.file.size
    };

    note.attachments.push(attachment);
    await note.save();

    res.json({ success: true, data: attachment });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete attachment from note
// @route   DELETE /api/upload/note/:noteId/attachment/:publicId
// @access  Private
const deleteAttachment = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.noteId, userId: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found.' });

    const publicId = decodeURIComponent(req.params.publicId);
    await cloudinary.uploader.destroy(publicId);

    note.attachments = note.attachments.filter(a => a.publicId !== publicId);
    await note.save();

    res.json({ success: true, message: 'Attachment deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadToNote, deleteAttachment };
