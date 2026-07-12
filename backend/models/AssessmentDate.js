const mongoose = require('mongoose');

const assessmentDateSchema = new mongoose.Schema({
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
  assessment_type: {
    type: Number,
    enum: [1, 2],
    required: true
  },
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  }
}, { timestamps: true });

assessmentDateSchema.index({ academic_year: 1, semester: 1, year: 1, assessment_type: 1 }, { unique: true });

module.exports = mongoose.model('AssessmentDate', assessmentDateSchema);
