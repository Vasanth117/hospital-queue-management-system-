const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Token = require('../models/Token');

const Engagement = require('../models/Engagement');

// @desc    Register a patient and generate a token
// @route   POST /api/patients/register
// @access  Public (or Private if using user accounts)
exports.registerPatient = async (req, res, next) => {
  const { name, email, phone, ageCategory, department, priorityLevel } = req.body;

  try {
    // 1. Find a doctor for the given department with the least patients
    const doctors = await Doctor.find({ department, status: { $ne: 'offline' } });

    if (doctors.length === 0) {
      return res.status(404).json({ success: false, error: 'No doctors available in this department' });
    }

    // Sort by number of waiting patients or current status (here we just pick the first available)
    const assignedDoctor = doctors[0];

    // 2. Create the patient profile (or find existing)
    // For this flow, let's assume 'user' is optional or comes from auth
    const patient = await Patient.create({
      user: req.user ? req.user.id : null,
      name,
      contact: phone,
      ageGroup: ageCategory,
      priorityLevel: priorityLevel || (ageCategory === 'senior' ? 2 : 3),
      assignedDoctor: assignedDoctor._id
    });

    // 3. Generate token
    const lastToken = await Token.findOne({ doctorId: assignedDoctor._id }).sort({ queuePosition: -1 });
    const nextQueuePosition = (lastToken ? lastToken.queuePosition : 0) + 1;

    // Estimated time calculation: (queue position - 1) * doctor's avg time per patient
    const estimatedTime = (nextQueuePosition - 1) * assignedDoctor.avgTimePerPatient;

    const token = await Token.create({
      tokenId: `TK-${Date.now().toString().slice(-6)}`,
      userId: req.user ? req.user.id : null,
      patientId: patient._id,
      doctorId: assignedDoctor._id,
      department: department,
      queuePosition: nextQueuePosition,
      estimatedTime: estimatedTime
    });

    // Update patient with token
    patient.tokenNumber = token.tokenId;
    await patient.save();

    // 4. Emit socket event for real-time updates
    req.io.to(department).emit('queueUpdated', {
      message: `New patient added to queue in ${department}`,
      token: token.tokenId,
      department: department,
      position: nextQueuePosition
    });
    // Also emit globally
    req.io.emit('queueUpdated', {
      message: `New patient in ${department} queue`,
      token: token.tokenId,
      department: department,
      position: nextQueuePosition
    });

    res.status(200).json({
      success: true,
      data: {
        token: token.tokenId,
        patientName: patient.name,
        doctor: assignedDoctor.name,
        department: department,
        queuePosition: nextQueuePosition,
        estimatedTime: estimatedTime
      }
    });

  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get patient's current token status
// @route   GET /api/patients/token/:tokenId
// @access  Public
exports.getTokenStatus = async (req, res, next) => {
  try {
    const token = await Token.findOne({ tokenId: req.params.tokenId })
      .populate('patientId')
      .populate('doctorId');

    if (!token) {
      return res.status(404).json({ success: false, error: 'Token not found' });
    }

    res.status(200).json({
      success: true,
      data: token
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
// @desc    Get latest active token for logged in user
// @route   GET /api/patients/me/token
// @access  Private
exports.getLatestToken = async (req, res, next) => {
  try {
    const token = await Token.findOne({ userId: req.user.id, status: { $in: ['waiting', 'active'] } })
      .sort({ createdAt: -1 })
      .populate({
        path: 'doctorId',
        populate: { path: 'user', select: 'name' }
      });

    if (!token) {
      return res.status(200).json({ success: true, data: null });
    }

    const doctor = token.doctorId;

    // Accurate live position count
    const position = await Token.countDocuments({
        doctorId: doctor._id,
        status: 'waiting',
        createdAt: { $lt: token.createdAt }
    }) + 1;

    res.status(200).json({
      success: true,
      data: {
        id: token._id,
        token: token.tokenId,
        number: token.tokenId.slice(-6),
        doctor: doctor.name,
        doctorId: doctor._id,
        position: position,
        waitTime: Math.max(0, (position - 1) * (doctor.avgTimePerPatient || 15)),
        room: 'Room ' + (doctor.room || '101'),
        department: token.department || doctor.department,
        status: token.status
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Save engagement session
// @route   POST /api/patients/engagement
// @access  Private
exports.saveEngagement = async (req, res, next) => {
    try {
        const { gamePlayed, timeSpent, score, ageGroup } = req.body;
        const engagement = await Engagement.create({
            userId: req.user.id,
            gamePlayed,
            timeSpent,
            score,
            ageGroup
        });
        res.status(200).json({ success: true, data: engagement });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Cancel active token
// @route   PUT /api/patients/cancel/:tokenId
// @access  Private
exports.cancelToken = async (req, res, next) => {
    try {
        const token = await Token.findOne({ tokenId: req.params.tokenId });
        if (!token) return res.status(404).json({ success: false, error: 'Token not found' });

        token.status = 'cancelled';
        await token.save();

        const patient = await Patient.findById(token.patientId);
        if (patient) {
            patient.status = 'cancelled';
            await patient.save();
        }

        // Notify doctors/admin
        req.io.emit('tokenCancelled', { tokenId: token.tokenId });

        res.status(200).json({ success: true, message: 'Token cancelled successfully' });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Submit feedback
// @route   POST /api/patients/feedback
// @access  Private
exports.submitFeedback = async (req, res, next) => {
    const Feedback = require('../models/Feedback');
    try {
        const { rating, comment, tokenId } = req.body;
        
        // Find the specific token to resolve the clinical context (Patient & Doctor)
        const token = await Token.findOne({ tokenId });
        if (!token) {
            return res.status(404).json({ success: false, error: 'Clinical token context not found. Feedback must be associated with a valid visit.' });
        }

        const feedback = await Feedback.create({
            patientId: token.patientId,
            doctorId: token.doctorId,
            rating,
            comments: comment // schema uses 'comments' plural
        });

        // Notify Admin of new feedback real-time with resolved user identity
        req.io.emit('newFeedback', {
            ...feedback._doc,
            userName: req.user.username || req.user.name,
            comment: comment // for admin display consistency
        });

        res.status(200).json({ success: true, data: feedback });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
// @desc    Get patient profile data (real-time aggregation)
// @route   GET /api/patients/me/profile
// @access  Private
exports.getPatientProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const patient = await Patient.findOne({ user: userId });
        
        // 1. Get total engagement score
        const engagements = await Engagement.find({ userId });
        const totalPoints = engagements.reduce((sum, e) => sum + (e.score || 0), 0);
        
        // 2. Get active token if any
        const activeToken = await Token.findOne({ userId, status: { $in: ['waiting', 'serving'] } })
            .sort({ createdAt: -1 });

        // 3. Get total consultation count (via prescriptions model if needed, or token count)
        const totalVisits = await Token.countDocuments({ userId, status: 'completed' });

        res.status(200).json({
            success: true,
            data: {
                user: {
                    name: req.user.username || req.user.name,
                    email: req.user.email,
                    phone: patient ? patient.phone : 'N/A',
                    city: 'Chennai, TN', // Placeholder or get from patient model
                },
                stats: {
                    totalPoints,
                    totalVisits,
                    activeToken: activeToken ? {
                        number: activeToken.tokenNumber,
                        position: activeToken.queuePosition, // This is calculated on fetch in current system, here we send raw
                        room: activeToken.doctorName ? 'Room ' + (activeToken.doctorName.length % 5 + 101) : 'Room 101',
                        status: activeToken.status
                    } : null
                }
            }
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
