const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const CourseAssignment = require('../models/CourseAssignment');
const Preference = require('../models/Preference');

// GET /api/rep/courses - Get courses for their year
router.get('/courses', protect, authorize('rep'), async (req, res) => {
  try {
    const assignments = await CourseAssignment.find({ year: req.user.year, batch: req.user.batch }).populate('course');
    res.status(200).json({ success: true, data: assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/rep/preferences - Submit grouping prefs
router.post('/preferences', protect, authorize('rep'), async (req, res) => {
  try {
    const { courseId, grouped_batches, academic_year, semester } = req.body;
    
    const pref = await Preference.create({
      academic_year,
      semester,
      year: req.user.year,
      course: courseId,
      grouped_batches,
      submitted_by: req.user._id
    });
    
    res.status(201).json({ success: true, data: pref });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
