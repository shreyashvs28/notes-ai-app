const Note = require('../models/Note.model');
const Folder = require('../models/Folder.model');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalNotes,
      totalFolders,
      recentNotes,
      tagStats,
      notesOverTime,
      archivedNotes,
      pinnedNotes
    ] = await Promise.all([
      Note.countDocuments({ userId, isArchived: false }),
      Folder.countDocuments({ userId }),
      Note.find({ userId, isArchived: false })
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('title updatedAt folderId tags wordCount')
        .populate('folderId', 'name color'),
      Note.aggregate([
        { $match: { userId, isArchived: false } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      Note.aggregate([
        { $match: { userId, createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Note.countDocuments({ userId, isArchived: true }),
      Note.countDocuments({ userId, isPinned: true })
    ]);

    res.json({
      success: true,
      data: {
        totalNotes,
        totalFolders,
        archivedNotes,
        pinnedNotes,
        recentActivity: recentNotes,
        topTags: tagStats,
        notesOverTime
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats };
