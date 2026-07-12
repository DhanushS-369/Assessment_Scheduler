const express = require('express');
const router = express.Router();
const ExamSchedule = require('../models/ExamSchedule');

// GET /api/public/schedule - Fetch published schedules
router.get('/schedule', async (req, res) => {
  try {
    const { year } = req.query;
    let query = { is_published: true };
    if (year) query.year = year;

    const schedules = await ExamSchedule.find(query)
      .populate('course')
      .populate('invigilator_faculty')
      .populate('invigilator_pg_scholars')
      .sort('date time_slot batch');
      
    res.status(200).json({ success: true, data: schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
