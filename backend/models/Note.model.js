const mongoose = require('mongoose');

const noteVersionSchema = new mongoose.Schema({
  content: String,
  title: String,
  savedAt: { type: Date, default: Date.now }
}, { _id: false });

const attachmentSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: String,
  name: String,
  type: String,
  size: Number
}, { _id: false });

const noteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    default: 'Untitled Note',
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    default: ''
  },
  contentText: {
    type: String,
    default: '' // Plain text version for search
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  folderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  color: {
    type: String,
    default: 'default'
  },
  attachments: [attachmentSchema],
  shareToken: {
    type: String,
    unique: true,
    sparse: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  aiData: {
    summary: String,
    flashcards: [{
      question: String,
      answer: String
    }],
    actionItems: [String],
    generatedTags: [String],
    linkedInPost: String,
    lastAiAction: String,
    lastAiAt: Date
  },
  versions: [noteVersionSchema],
  wordCount: {
    type: Number,
    default: 0
  },
  readTime: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Text index for full-text search
noteSchema.index({ title: 'text', contentText: 'text', tags: 'text' });
noteSchema.index({ userId: 1, updatedAt: -1 });
noteSchema.index({ userId: 1, folderId: 1 });
noteSchema.index({ userId: 1, tags: 1 });
noteSchema.index({ shareToken: 1 });

// Calculate word count and read time before saving
noteSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    const plainText = this.content.replace(/<[^>]*>/g, '').replace(/[#*_`]/g, '');
    this.contentText = plainText;
    const words = plainText.trim().split(/\s+/).filter(w => w.length > 0);
    this.wordCount = words.length;
    this.readTime = Math.ceil(this.wordCount / 200); // ~200 wpm
  }
  next();
});

module.exports = mongoose.model('Note', noteSchema);
