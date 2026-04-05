const mongoose = require('mongoose');

const EngagementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  tokenId: String, // Or patientId
  gamePlayed: {
    type: String,
    required: true
  },
  timeSpent: {
    type: Number, // in seconds
    default: 0
  },
  score: {
    type: Number,
    default: 0
  },
  ageGroup: String, // kids/adult/senior
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Engagement', EngagementSchema);
