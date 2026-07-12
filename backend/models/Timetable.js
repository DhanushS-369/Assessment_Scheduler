const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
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
  batch: {
    type: String,
    enum: ['N', 'P', 'Q'],
    required: true
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

timetableSchema.index({ academic_year: 1, semester: 1, year: 1, batch: 1 }, { unique: true });

module.exports = mongoose.model('Timetable', timetableSchema);
