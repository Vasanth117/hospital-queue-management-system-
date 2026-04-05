const express = require('express');
const {
  registerPatient,
  getTokenStatus,
  getLatestToken,
  saveEngagement,
  cancelToken,
  submitFeedback,
  getPatientProfile
} = require('../controllers/patientController');

const router = express.Router();

const { protect } = require('../middleware/auth');

router.get('/me/profile', protect, getPatientProfile);
router.post('/register', registerPatient);
router.get('/token/:tokenId', getTokenStatus);
router.get('/me/token', protect, getLatestToken);
router.post('/engagement', protect, saveEngagement);
router.put('/cancel/:tokenId', protect, cancelToken);
router.put('/cancel/:tokenId', protect, cancelToken);
router.post('/feedback_DEPRECATED', protect, (req, res) => res.status(410).json({ error: 'Use /api/feedback' }));

module.exports = router;
