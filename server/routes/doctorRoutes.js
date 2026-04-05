const express = require('express');
const {
  getDoctorQueue,
  nextPatient,
  updateStatus,
  finishConsultation,
  getHistory,
  getStats
} = require('../controllers/doctorController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/queue', protect, authorize('doctor'), getDoctorQueue);
router.get('/history', protect, authorize('doctor'), getHistory);
router.get('/stats', protect, authorize('doctor'), getStats);
router.put('/next', protect, authorize('doctor'), nextPatient);
router.put('/finish', protect, authorize('doctor'), finishConsultation);
router.put('/status', protect, authorize('doctor'), updateStatus);

module.exports = router;
