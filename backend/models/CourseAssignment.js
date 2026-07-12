const mongoose = require('mongoose');

const courseAssignmentSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    required: true
  },
  lab_main_faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty'
  },
  lab_assistant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty'
  },
  batch: {
    type: String,
    enum: ['N', 'P', 'Q'],
    required: true
  },
  year: {
    type: Number,
    enum: [1, 2, 3, 4],
    required: true
  },
  academic_year: {
    type: String, // e.g., "2024-25"
    required: true
  },
  semester: {
    type: Number,
    required: true
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Ensure unique assignment per batch/course/semester
courseAssignmentSchema.index({ course: 1, batch: 1, academic_year: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('CourseAssignment', courseAssignmentSchema);
