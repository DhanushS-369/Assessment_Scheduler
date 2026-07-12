const mongoose = require('mongoose');

const timetableEntrySchema = new mongoose.Schema({
  timetable: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timetable',
    required: true
  },
  day: {
    type: String,
    enum: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
    required: true
  },
  time_slot: {
    type: String,
    enum: ['Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6', 'Period 7', 'Period 8'],
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty'
  },
  is_lab: {
    type: Boolean,
    default: false
  },
  is_blocked: {
    type: Boolean,
    default: false
  },
  block_reason: {
    type: String
  }
}, { timestamps: true });

timetableEntrySchema.index({ timetable: 1, day: 1, time_slot: 1 }, { unique: true });

module.exports = mongoose.model('TimetableEntry', timetableEntrySchema);
