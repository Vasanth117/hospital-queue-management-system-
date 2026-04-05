const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  specialization: {
    type: String,
    required: [true, 'Please add a specialization']
  },
  status: {
    type: String,
    enum: ['active', 'break', 'offline'],
    default: 'offline'
  },
  currentPatientId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Patient'
  },
  totalPatientsHandled: {
    type: Number,
    default: 0
  },
  avgTimePerPatient: {
    type: Number, // in minutes
    default: 15
  },
  department: {
    type: String,
    required: [true, 'Please assign a department']
  },
  availability: [
    {
      day: String,
      startTime: String,
      endTime: String
    }
  ]
});

module.exports = mongoose.model('Doctor', DoctorSchema);
