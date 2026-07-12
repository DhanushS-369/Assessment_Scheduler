const mongoose = require('mongoose');

const preferenceSchema = new mongoose.Schema({
  academic_year: {
    type: String,
    required: true
  },
  semester: {
    type: Number,
    required: true
  },
  year: {
    type: Number,
    enum: [1, 2, 3, 4],
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  grouped_batches: [{
    type: String,
    enum: ['N', 'P', 'Q']
  }],
  submitted_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Preference', preferenceSchema);
