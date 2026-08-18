const Note = require('../models/Note.model');
const aiService = require('../services/ai.service');

const getNote = async (noteId, userId) => {
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) throw { statusCode: 404, message: 'Note not found.' };
  return note;
};

const getPlainText = (content) => {
  return content.replace(/<[^>]*>/g, '').replace(/[#*_`]/g, '').trim();
};

// @desc    Summarize note
// @route   POST /api/ai/summarize/:noteId
const summarize = async (req, res, next) => {
  try {
    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content || note.title);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content to summarize.' });

    const result = await aiService.summarize(plainText);

    // Save to note
    await Note.findByIdAndUpdate(note._id, {
      'aiData.summary': result.summary?.join('\n• '),
      'aiData.lastAiAction': 'summarize',
      'aiData.lastAiAt': new Date()
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate title from content
// @route   POST /api/ai/generate-title/:noteId
const generateTitle = async (req, res, next) => {
  try {
    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content.' });

    const result = await aiService.generateTitle(plainText);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate tags
// @route   POST /api/ai/generate-tags/:noteId
const generateTags = async (req, res, next) => {
  try {
    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content || note.title);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content.' });

    const result = await aiService.generateTags(plainText, note.tags);

    // Save generated tags
    await Note.findByIdAndUpdate(note._id, {
      'aiData.generatedTags': result.tags,
      'aiData.lastAiAction': 'generate-tags',
      'aiData.lastAiAt': new Date()
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Extract action items
// @route   POST /api/ai/action-items/:noteId
const extractActionItems = async (req, res, next) => {
  try {
    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content.' });

    const result = await aiService.extractActionItems(plainText);

    await Note.findByIdAndUpdate(note._id, {
      'aiData.actionItems': result.actionItems,
      'aiData.lastAiAction': 'action-items',
      'aiData.lastAiAt': new Date()
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Convert to LinkedIn post
// @route   POST /api/ai/linkedin/:noteId
const toLinkedIn = async (req, res, next) => {
  try {
    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content || note.title);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content.' });

    const result = await aiService.toLinkedIn(plainText);

    await Note.findByIdAndUpdate(note._id, {
      'aiData.linkedInPost': result.post,
      'aiData.lastAiAction': 'linkedin',
      'aiData.lastAiAt': new Date()
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Improve writing
// @route   POST /api/ai/improve/:noteId
const improveWriting = async (req, res, next) => {
  try {
    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content.' });

    const result = await aiService.improveWriting(plainText);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Explain simply
// @route   POST /api/ai/explain/:noteId
const explainSimply = async (req, res, next) => {
  try {
    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content || note.title);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content.' });

    const result = await aiService.explainSimply(plainText);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate flashcards
// @route   POST /api/ai/flashcards/:noteId
const generateFlashcards = async (req, res, next) => {
  try {
    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content || note.title);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content.' });

    const result = await aiService.generateFlashcards(plainText);

    await Note.findByIdAndUpdate(note._id, {
      'aiData.flashcards': result.flashcards,
      'aiData.lastAiAction': 'flashcards',
      'aiData.lastAiAt': new Date()
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Chat with note
// @route   POST /api/ai/chat/:noteId
const chatWithNote = async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ success: false, message: 'Question is required.' });

    const note = await getNote(req.params.noteId, req.user._id);
    const plainText = getPlainText(note.content || note.title);
    if (!plainText) return res.status(400).json({ success: false, message: 'Note has no content.' });

    const result = await aiService.chatWithNote(plainText, question);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  summarize, generateTitle, generateTags, extractActionItems,
  toLinkedIn, improveWriting, explainSimply, generateFlashcards, chatWithNote
};
