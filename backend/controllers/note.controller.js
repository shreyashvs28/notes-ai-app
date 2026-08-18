const Note = require('../models/Note.model');
const crypto = require('crypto');

// @desc    Get all notes for user
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      folderId,
      tags,
      sortBy = 'updatedAt',
      sortOrder = 'desc',
      archived = false,
      pinned
    } = req.query;

    const query = {
      userId: req.user._id,
      isArchived: archived === 'true'
    };

    // Folder filter
    if (folderId === 'null' || folderId === '') {
      query.folderId = null;
    } else if (folderId) {
      query.folderId = folderId;
    }

    // Tags filter
    if (tags) {
      const tagArray = tags.split(',').map(t => t.trim().toLowerCase());
      query.tags = { $in: tagArray };
    }

    // Pinned filter
    if (pinned === 'true') query.isPinned = true;

    // Full-text search
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { isPinned: -1, [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const [notes, total] = await Promise.all([
      Note.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('folderId', 'name color icon')
        .lean(),
      Note.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: notes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private
const getNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('folderId', 'name color icon');

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found.' });
    }

    res.json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public note by share token
// @route   GET /api/notes/shared/:token
// @access  Public
const getSharedNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({ shareToken: req.params.token, isPublic: true })
      .select('-userId -versions -aiData');

    if (!note) {
      return res.status(404).json({ success: false, message: 'Shared note not found.' });
    }

    res.json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res, next) => {
  try {
    const { title, content, tags, folderId, color } = req.body;

    const note = await Note.create({
      userId: req.user._id,
      title: title || 'Untitled Note',
      content: content || '',
      tags: tags || [],
      folderId: folderId || null,
      color: color || 'default'
    });

    await note.populate('folderId', 'name color icon');

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${req.user._id}`).emit('note-created', note);
    }

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// @desc    Update note (auto-save)
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found.' });
    }

    // Save version if content has changed significantly
    if (req.body.content !== undefined && req.body.content !== note.content) {
      const versions = note.versions || [];
      if (versions.length >= 10) versions.shift(); // Keep max 10 versions
      versions.push({ content: note.content, title: note.title });
      req.body.versions = versions;
    }

    const allowedFields = ['title', 'content', 'tags', 'folderId', 'isPinned', 'isArchived', 'color', 'versions'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        note[field] = req.body[field];
      }
    });

    await note.save();
    await note.populate('folderId', 'name color icon');

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.to(`note-${note._id}`).emit('note-updated', note);
    }

    res.json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found.' });
    }

    res.json({ success: true, message: 'Note deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle share link
// @route   POST /api/notes/:id/share
// @access  Private
const toggleShare = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found.' });

    if (note.isPublic) {
      note.isPublic = false;
      note.shareToken = undefined;
    } else {
      note.isPublic = true;
      note.shareToken = crypto.randomBytes(20).toString('hex');
    }

    await note.save();
    res.json({ success: true, data: { isPublic: note.isPublic, shareToken: note.shareToken } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tags for user
// @route   GET /api/notes/tags
// @access  Private
const getAllTags = async (req, res, next) => {
  try {
    const tags = await Note.aggregate([
      { $match: { userId: req.user._id, isArchived: false } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 100 }
    ]);

    res.json({ success: true, data: tags });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNotes, getNote, getSharedNote, createNote, updateNote, deleteNote, toggleShare, getAllTags };
