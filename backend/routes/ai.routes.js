const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const {
  summarize, generateTitle, generateTags, extractActionItems,
  toLinkedIn, improveWriting, explainSimply, generateFlashcards, chatWithNote
} = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth.middleware');

// AI-specific rate limiter (stricter)
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.AI_RATE_LIMIT_MAX) || 20,
  message: { success: false, message: 'Too many AI requests. Please wait before trying again.' }
});

router.use(protect);
router.use(aiLimiter);

router.post('/summarize/:noteId', summarize);
router.post('/generate-title/:noteId', generateTitle);
router.post('/generate-tags/:noteId', generateTags);
router.post('/action-items/:noteId', extractActionItems);
router.post('/linkedin/:noteId', toLinkedIn);
router.post('/improve/:noteId', improveWriting);
router.post('/explain/:noteId', explainSimply);
router.post('/flashcards/:noteId', generateFlashcards);
router.post('/chat/:noteId', chatWithNote);

module.exports = router;
