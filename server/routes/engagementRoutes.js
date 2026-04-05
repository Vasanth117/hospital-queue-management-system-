const express = require('express');
const {
  trackEngagement,
  getEngagementStats
} = require('../controllers/engagementController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', trackEngagement);
router.get('/', protect, authorize('admin'), getEngagementStats);

module.exports = router;
