const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    default: null
  },
  name: {
    type: String,
    required: true
  },
  ageGroup: {
    type: String,
    enum: ['kid', 'adult', 'senior'],
    required: [true, 'Please specify an age group']
  },
  contact: {
    type: String,
    required: [true, 'Please add a contact phone number']
  },
  tokenNumber: {
    type: String
  },
  status: {
    type: String,
    enum: ['waiting', 'in-progress', 'completed', 'cancelled'],
    default: 'waiting'
  },
  priorityLevel: {
    type: Number,
    default: 3 // 1: Emergency, 2: Senior, 3: Normal
  },
  assignedDoctor: {
    type: mongoose.Schema.ObjectId,
    ref: 'Doctor'
  },
  admitDate: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Patient', PatientSchema);
