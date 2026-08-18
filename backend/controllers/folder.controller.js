const Folder = require('../models/Folder.model');
const Note = require('../models/Note.model');

// @desc    Get all folders for user
// @route   GET /api/folders
// @access  Private
const getFolders = async (req, res, next) => {
  try {
    const folders = await Folder.find({ userId: req.user._id }).sort({ order: 1, createdAt: 1 });

    // Get note counts per folder
    const noteCounts = await Note.aggregate([
      { $match: { userId: req.user._id, isArchived: false } },
      { $group: { _id: '$folderId', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    noteCounts.forEach(item => {
      countMap[item._id?.toString()] = item.count;
    });

    const foldersWithCount = folders.map(folder => ({
      ...folder.toObject(),
      noteCount: countMap[folder._id.toString()] || 0
    }));

    res.json({ success: true, data: foldersWithCount });
  } catch (error) {
    next(error);
  }
};

// @desc    Create folder
// @route   POST /api/folders
// @access  Private
const createFolder = async (req, res, next) => {
  try {
    const { name, color, icon, parentId } = req.body;

    const folder = await Folder.create({
      userId: req.user._id,
      name,
      color: color || '#6366f1',
      icon: icon || 'folder',
      parentId: parentId || null
    });

    res.status(201).json({ success: true, data: { ...folder.toObject(), noteCount: 0 } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update folder
// @route   PUT /api/folders/:id
// @access  Private
const updateFolder = async (req, res, next) => {
  try {
    const { name, color, icon, order } = req.body;

    const folder = await Folder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { name, color, icon, order },
      { new: true, runValidators: true }
    );

    if (!folder) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }

    res.json({ success: true, data: folder });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete folder
// @route   DELETE /api/folders/:id
// @access  Private
const deleteFolder = async (req, res, next) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, userId: req.user._id });
    if (!folder) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }

    // Move notes to root
    await Note.updateMany({ folderId: folder._id }, { folderId: null });

    await folder.deleteOne();

    res.json({ success: true, message: 'Folder deleted. Notes moved to root.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getFolders, createFolder, updateFolder, deleteFolder };
