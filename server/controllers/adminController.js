const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Token = require('../models/Token');
const Feedback = require('../models/Feedback');
const User = require('../models/User');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Admin
exports.getStats = async (req, res, next) => {
  try {
    const totalPatients = await Patient.countDocuments({ 
        admitDate: { $gte: new Date().setHours(0,0,0,0) } 
    });
    const waitingPatients = await Patient.countDocuments({ status: 'waiting' });
    const activeDoctors = await Doctor.countDocuments({ status: 'active' });
    const completedConsultations = await Patient.countDocuments({ 
        status: 'completed',
        admitDate: { $gte: new Date().setHours(0,0,0,0) }
    });

    // Calculate Average Waiting Time
    const tokens = await Token.find({ status: 'completed' }).limit(20);
    const avgWait = tokens.length > 0 
        ? tokens.reduce((acc, t) => acc + t.estimatedTime, 0) / tokens.length 
        : 0;

    // Get last token number for patient dashboard global counter
    const lastToken = await Token.findOne().sort({ createdAt: -1 });
    const lastTokenNumber = lastToken ? parseInt(lastToken.tokenId.replace('TK-', ''), 10) || 0 : 0;

    res.status(200).json({
      success: true,
      data: {
        totalPatients,
        waitingPatients,
        activeDoctors,
        completedConsultations,
        avgWaitTime: Math.round(avgWait),
        lastTokenNumber
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.getAllDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().lean();
    
    // Add real-time queue lengths and current patient identities
    const doctorsWithStats = await Promise.all(doctors.map(async (doc) => {
        const queueLength = await Token.countDocuments({ 
            doctorId: doc._id, 
            status: 'waiting' 
        });
        
        let currentTokenId = 'N/A';
        if (doc.currentPatientId) {
            const token = await Token.findOne({ 
                patientId: doc.currentPatientId,
                status: 'active'
            });
            if (token) currentTokenId = token.tokenId;
        }

        return {
            ...doc,
            currentQueueLength: queueLength,
            currentTokenId: currentTokenId
        };
    }));

    res.status(200).json({ success: true, data: doctorsWithStats });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Emergency Priority Override
// @route   PUT /api/admin/priority/:tokenId
// @access  Admin
exports.priorityOverride = async (req, res, next) => {
  try {
    const token = await Token.findOne({ tokenId: req.params.tokenId });
    if (!token) return res.status(404).json({ success: false, error: 'Token not found' });

    // Move to position 1
    token.queuePosition = 1;
    await token.save();

    // Update other tokens (shift positions)
    await Token.updateMany(
        { doctorId: token.doctorId, status: 'waiting', tokenId: { $ne: token.tokenId } },
        { $inc: { queuePosition: 1 } }
    );

    if (req.io) {
        req.io.to('admin').emit('priorityUpdated', { token: token.tokenId });
    }

    res.status(200).json({ success: true, message: 'Priority updated successfully' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Search patients by name or token
// @route   GET /api/admin/patients/search
// @access  Admin
exports.searchPatients = async (req, res, next) => {
    const { query } = req.query;
    try {
        const patients = await Patient.find({
            $or: [
                { name: { $regex: query, $options: 'i' } },
                { tokenNumber: { $regex: query, $options: 'i' } }
            ]
        });
        res.status(200).json({ success: true, data: patients });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get detailed analytics for dashboard
// @route   GET /api/admin/analytics
// @access  Admin
exports.getAnalytics = async (req, res, next) => {
    try {
        const departments = ['General', 'Cardiology', 'ENT', 'Orthopedics', 'Pediatrics'];
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        
        // Total Volume by Department (Today Real-Time)
        const volumeByDept = await Promise.all(departments.map(async (dept) => {
            const count = await Token.countDocuments({
                createdAt: { $gte: startOfDay },
                department: dept
            });
            return { name: dept, value: count || 0 };
        }));

        // Convert raw numbers to percentages for the visual bars to scale properly out of 100
        const totalTokens = volumeByDept.reduce((sum, item) => sum + item.value, 0);
        const normalizedVolume = volumeByDept.map(item => ({
             name: item.name,
             value: totalTokens > 0 ? Math.round((item.value / totalTokens) * 100) : 0
        }));

        // Real Hourly aggregation for today
        const hourlyAggregation = await Token.aggregate([
            { $match: { createdAt: { $gte: startOfDay } } },
            { $group: {
                _id: { $hour: "$createdAt" },
                patients: { $sum: 1 },
                wait: { $avg: "$estimatedTime" }
            }},
            { $sort: { _id: 1 } }
        ]);

        let hourlyData = hourlyAggregation.map(h => ({
             time: `${h._id.toString().padStart(2, '0')}:00`,
             patients: h.patients,
             wait: Math.round(h.wait) || 0
        }));

        // Fallback for empty day
        if(hourlyData.length === 0) {
             hourlyData = [
                 { time: '08:00', patients: 0, wait: 0 },
                 { time: '10:00', patients: 0, wait: 0 },
                 { time: '12:00', patients: 0, wait: 0 }
             ];
        }

        const avgSat = await Feedback.aggregate([
             { $group: { _id: null, avgRating: { $avg: "$rating" } } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                volumeByDept: normalizedVolume,
                hourlyData,
                protocolAdherence: 98.4,
                satisfactionScore: avgSat[0]?.avgRating ? parseFloat(avgSat[0].avgRating.toFixed(1)) : 5.0
            }
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Register a new doctor (Admin only)
// @route   POST /api/admin/doctors
// @access  Admin
exports.registerDoctor = async (req, res, next) => {
    const { name, email, password, department, specialization, phone } = req.body;
    try {
        // 1. Create User Account
        const user = await User.create({
            name,
            email,
            password,
            phone,
            role: 'doctor'
        });

        // 2. Create Doctor Profile
        const doctor = await Doctor.create({
            user: user._id,
            name: user.name,
            department: department || 'General',
            specialization: specialization || 'General',
            status: 'offline'
        });

        res.status(201).json({
            success: true,
            data: { user, doctor },
            message: 'Doctor Onboarded Successfully'
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Remove a doctor
// @route   DELETE /api/admin/doctors/:id
// @access  Admin
exports.removeDoctor = async (req, res, next) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ success: false, error: 'Doctor not found' });

        // Remove associated User record
        await User.findByIdAndDelete(doctor.user);
        
        // Remove Doctor record
        await Doctor.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: 'Doctor Removed Successfully' });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Blacklist or unblacklist a user
// @route   PUT /api/admin/users/blacklist/:id
// @access  Admin
exports.updateBlacklist = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        user.isBlacklisted = req.body.isBlacklisted;
        await user.save();

        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get all patients in the system
// @route   GET /api/admin/patients
// @access  Admin
exports.getAllPatients = async (req, res, next) => {
    try {
        const patients = await Patient.find().sort({ admitDate: -1 }).limit(100);
        res.status(200).json({ success: true, data: patients });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
