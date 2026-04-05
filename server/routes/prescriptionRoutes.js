const express = require('express');
const {
  addPrescription,
  getMyPrescriptions,
  getPatientPrescriptions
} = require('../controllers/prescriptionController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('doctor'), addPrescription);
router.get('/my', protect, getMyPrescriptions);
router.get('/patient/:patientId', protect, getPatientPrescriptions);

module.exports = router;
