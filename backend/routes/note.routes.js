const express = require('express');
const router = express.Router();
const {
  getNotes, getNote, getSharedNote, createNote, updateNote,
  deleteNote, toggleShare, getAllTags
} = require('../controllers/note.controller');
const { protect } = require('../middleware/auth.middleware');

// Public route
router.get('/shared/:token', getSharedNote);

// Protected routes
router.use(protect);

router.route('/')
  .get(getNotes)
  .post(createNote);

router.get('/tags/all', getAllTags);

router.route('/:id')
  .get(getNote)
  .put(updateNote)
  .delete(deleteNote);

router.post('/:id/share', toggleShare);

module.exports = router;
