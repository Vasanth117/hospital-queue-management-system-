const Doctor = require('../models/Doctor');
const Token = require('../models/Token');
const Patient = require('../models/Patient');

// @desc    Get all patients in queue for assigned doctor
// @route   GET /api/doctors/queue
// @access  Doctor
exports.getDoctorQueue = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });

    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor profile not found' });
    }

    const tokens = await Token.find({ doctorId: doctor._id, status: 'waiting' })
      .sort({ queuePosition: 1 })
      .populate('patientId');

    res.status(200).json({
      success: true,
      count: tokens.length,
      data: tokens
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Update queue to next patient
// @route   PUT /api/doctors/next
// @access  Doctor
exports.nextPatient = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });

    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor not found' });
    }

    // 1. Mark current patient as completed
    if (doctor.currentPatientId) {
      const currentToken = await Token.findOne({ patientId: doctor.currentPatientId, status: 'active' });
      if (currentToken) {
        currentToken.status = 'completed';
        await currentToken.save();
      }

      const currentPatient = await Patient.findById(doctor.currentPatientId);
      currentPatient.status = 'completed';
      await currentPatient.save();
    }

    // 2. Clear current patient
    doctor.currentPatientId = null;
    doctor.totalPatientsHandled += 1;
    await doctor.save();

    // 3. Find next patient in queue
    const nextToken = await Token.findOne({ doctorId: doctor._id, status: 'waiting' }).sort({ queuePosition: 1 });

    if (!nextToken) {
      return res.status(200).json({ success: true, message: 'No more patients in queue' });
    }

    // 4. Update next patient to active
    nextToken.status = 'active';
    await nextToken.save();

    const nextPatient = await Patient.findById(nextToken.patientId);
    nextPatient.status = 'in-progress';
    await nextPatient.save();

    doctor.currentPatientId = nextPatient._id;
    await doctor.save();

    // 5. Emit socket event for real-time updates to Admin and Patients
    req.io.to(doctor.department).emit('nextServing', {
      message: `Now serving Token: ${nextToken.tokenId}`,
      token: nextToken.tokenId,
      patientName: nextPatient.name,
      doctorName: doctor.name
    });

    res.status(200).json({
      success: true,
      data: {
        message: `Now serving ${nextPatient.name}`,
        token: nextToken.tokenId,
        patientDetails: nextPatient
      }
    });

  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Complete current consultation without calling next
// @route   PUT /api/doctors/finish
// @access  Doctor
exports.finishConsultation = async (req, res, next) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user.id });
        if (!doctor || !doctor.currentPatientId) {
            return res.status(400).json({ success: false, error: 'No active patient session' });
        }

        // 1. Mark current patient as completed
        const currentToken = await Token.findOne({ patientId: doctor.currentPatientId, status: 'active' });
        if (currentToken) {
            currentToken.status = 'completed';
            await currentToken.save();
        }

        const currentPatient = await Patient.findById(doctor.currentPatientId);
        if (currentPatient) {
            currentPatient.status = 'completed';
            await currentPatient.save();
        }

        // 2. Clear current patient and increment stats
        doctor.currentPatientId = null;
        doctor.totalPatientsHandled += 1;
        await doctor.save();

        res.status(200).json({ success: true, message: 'Consultation completed' });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Change doctor status (break/active)
// @route   PUT /api/doctors/status
// @access  Doctor
exports.updateStatus = async (req, res, next) => {
    try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    const { status } = req.body;

    doctor.status = status;
    await doctor.save();

    res.status(200).json({
      success: true,
      data: doctor
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get physician's consultation history
// @route   GET /api/doctors/history
// @access  Doctor
exports.getHistory = async (req, res, next) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user.id });
        if (!doctor) return res.status(404).json({ success: false, error: 'Doctor not found' });

        const history = await Token.find({ doctorId: doctor._id, status: 'completed' })
            .sort({ createdAt: -1 })
            .populate('patientId')
            .limit(50);

        res.status(200).json({ success: true, data: history });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get detailed physician analytics
// @route   GET /api/doctors/stats
// @access  Doctor
exports.getStats = async (req, res, next) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user.id });
        if (!doctor) return res.status(404).json({ success: false, error: 'Doctor not found' });

        const completedToday = await Token.countDocuments({
            doctorId: doctor._id,
            status: 'completed',
            createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) }
        });

        res.status(200).json({
            success: true,
            data: {
                totalPatientsHandled: doctor.totalPatientsHandled,
                avgTimePerPatient: doctor.avgTimePerPatient,
                completedToday,
                satisfactionScore: 4.8, 
                protocolAdherence: 99.5 
            }
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
