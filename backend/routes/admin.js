const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const AssessmentDate = require('../models/AssessmentDate');
const ExamSchedule = require('../models/ExamSchedule');
const User = require('../models/User');
const { generateSchedule } = require('../services/schedulerService');

// POST /api/admin/dates - Setup dates
router.post('/dates', protect, authorize('admin'), async (req, res) => {
  try {
    const { academic_year, semester, year, assessment_type, start_date, end_date } = req.body;
    
    // Check if exists, then update or create
    let dateObj = await AssessmentDate.findOne({ year, assessment_type });
    if (dateObj) {
      dateObj.start_date = start_date;
      dateObj.end_date = end_date;
      dateObj.academic_year = academic_year;
      dateObj.semester = semester;
      await dateObj.save();
    } else {
      dateObj = await AssessmentDate.create(req.body);
    }
    res.status(200).json({ success: true, data: dateObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/admin/generate - Trigger Engine
router.post('/generate', protect, authorize('admin'), async (req, res) => {
  try {
    const { year, assessment_type } = req.body;
    const schedule = await generateSchedule(year, assessment_type);
    res.status(200).json({ success: true, data: schedule });
  } catch (error) {
    console.error('GENERATE ERROR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/draft - Get draft
router.get('/draft', protect, authorize('admin'), async (req, res) => {
  try {
    const { year, assessment_type } = req.query;
    const schedule = await ExamSchedule.find({ year, assessment_type, is_published: false })
      .populate('course')
      .populate('invigilator_faculty')
      .populate('invigilator_pg_scholars')
      .sort('date');
    res.status(200).json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/admin/publish - Publish draft
router.post('/publish', protect, authorize('admin'), async (req, res) => {
  try {
    const { year, assessment_type } = req.body;
    await ExamSchedule.updateMany({ year, assessment_type, is_published: false }, { is_published: true });
    res.status(200).json({ success: true, message: 'Published successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
