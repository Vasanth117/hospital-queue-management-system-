const Prescription = require('../models/Prescription');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Token = require('../models/Token');

// @desc    Add a digital prescription (called by doctor after consultation)
// @route   POST /api/prescriptions
// @access  Doctor
exports.addPrescription = async (req, res, next) => {
  const { patientId, tokenId, medications, notes } = req.body;

  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) return res.status(404).json({ success: false, error: 'Doctor profile not found' });

    const prescription = await Prescription.create({
      patientId,
      doctorId: doctor._id,
      medications: medications || [],
      notes: notes || ''
    });

    // Mark the token as completed if tokenId provided
    if (tokenId) {
      await Token.findByIdAndUpdate(tokenId, { status: 'completed' });
    }

    // Socket broadcast to patient
    if (req.io) {
      req.io.emit('prescriptionReady', {
        patientId,
        message: 'Your prescription is ready. Please check your profile.',
        prescriptionId: prescription._id
      });
    }

    const populated = await Prescription.findById(prescription._id)
      .populate({ path: 'doctorId', populate: { path: 'user', select: 'name' } });

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get all prescriptions for the logged-in patient
// @route   GET /api/prescriptions/my
// @access  Patient (Private)
exports.getMyPrescriptions = async (req, res, next) => {
  try {
    // Find patient profile linked to logged-in user
    const patient = await Patient.findOne({ user: req.user.id });

    if (!patient) {
      // Try finding via token
      const token = await Token.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
      if (!token) return res.status(200).json({ success: true, data: [] });

      const prescriptions = await Prescription.find({ patientId: token.patientId })
        .populate({ path: 'doctorId', populate: { path: 'user', select: 'name' } })
        .sort({ createdAt: -1 });

      return res.status(200).json({ success: true, data: prescriptions });
    }

    const prescriptions = await Prescription.find({ patientId: patient._id })
      .populate({ path: 'doctorId', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: prescriptions });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get prescriptions for a specific patient (doctor/admin view)
// @route   GET /api/prescriptions/patient/:patientId
// @access  Doctor/Admin
exports.getPatientPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ patientId: req.params.patientId })
      .populate({ path: 'doctorId', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: prescriptions });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
