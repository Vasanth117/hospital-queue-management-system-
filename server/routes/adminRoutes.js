const express = require('express');
const {
  getStats,
  getAllDoctors,
  searchPatients,
  priorityOverride,
  updateBlacklist,
  getAnalytics,
  registerDoctor,
  removeDoctor,
  getAllPatients
} = require('../controllers/adminController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', getStats);
router.get('/analytics', protect, authorize('admin'), getAnalytics);
router.get('/doctors', protect, authorize('admin'), getAllDoctors);
router.post('/doctors', protect, authorize('admin'), registerDoctor);
router.delete('/doctors/:id', protect, authorize('admin'), removeDoctor);
router.get('/patients', protect, authorize('admin'), getAllPatients);
router.get('/patients/search', protect, authorize('admin'), searchPatients);
router.put('/priority/:tokenId', protect, authorize('admin'), priorityOverride);
router.put('/users/blacklist/:id', protect, authorize('admin'), updateBlacklist);


module.exports = router;
