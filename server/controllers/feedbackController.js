const Feedback = require('../models/Feedback');
const Token = require('../models/Token');

// @desc    Submit feedback (Unified Real-time Engine)
// @route   POST /api/feedback
// @access  Private (Patient)
exports.submitFeedback = async (req, res, next) => {
  const { rating, comment, tokenId } = req.body;

  try {
    // 1. Resolve clinical context from token
    const token = await Token.findOne({ tokenId });
    if (!token) {
        return res.status(404).json({ success: false, error: 'Clinical context not found for this identifier.' });
    }

    // Basic AI Sentiment Analysis
    let sentimentScore = 0;
    if (comment) {
      const lower = comment.toLowerCase();
      const negWords = ['bad', 'slow', 'rude', 'terrible', 'wait', 'worst'];
      const posWords = ['good', 'great', 'kind', 'fast', 'amazing', 'satisfied'];
      const negCount = negWords.filter(w => lower.includes(w)).length;
      const posCount = posWords.filter(w => lower.includes(w)).length;
      sentimentScore = (posCount - negCount) / (posCount + negCount || 1);
    }

    const feedback = await Feedback.create({
      patientId: token.patientId,
      doctorId: token.doctorId,
      rating,
      comments: comment,
      sentimentScore
    });

    // 2. Real-time broadcast to Admin stack
    req.io.emit('newFeedback', {
        ...feedback._doc,
        userName: req.user.username || req.user.name,
        comment: comment
    });

    // 3. High-priority alert if critical
    if (sentimentScore < -0.3) {
        req.io.emit('emergency', {
            type: 'Negative Feedback Alert',
            message: `Priority Attention: Dr. ${token.doctorName || 'Assigned Physician'} received critical feedback from ${req.user.username || 'Patient'}.`,
            department: token.department || 'General'
        });
    }

    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get all feedback for admin analytics
// @route   GET /api/feedback
// @access  Admin
exports.getAllFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.find()
      .populate('patientId', 'name')
      .populate('doctorId', 'name department');

    res.status(200).json({ success: true, data: feedback });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
