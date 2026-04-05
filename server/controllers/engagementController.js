const Engagement = require('../models/Engagement');

// @desc    Track game start/played
// @route   POST /api/engagement
// @access  Public (Patient)
exports.trackEngagement = async (req, res, next) => {
  const { tokenId, gamePlayed, timeSpent, score, ageGroup } = req.body;

  try {
    const engagement = await Engagement.create({
      tokenId,
      gamePlayed,
      timeSpent,
      score,
      ageGroup
    });
    res.status(201).json({ success: true, data: engagement });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get engagement stats for admin
// @route   GET /api/engagement
// @access  Admin
exports.getEngagementStats = async (req, res, next) => {
  try {
    const stats = await Engagement.aggregate([
      { $group: { _id: '$ageGroup', totalTime: { $sum: '$timeSpent' }, count: { $sum: 1 } } }
    ]);
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
