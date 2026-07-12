const mongoose = require('mongoose');

const pgScholarSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  roll_number: {
    type: String,
    required: true,
    unique: true
  },
  is_available: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('PGScholar', pgScholarSchema);
