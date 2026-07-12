const AssessmentDate = require('../models/AssessmentDate');
const Preference = require('../models/Preference');
const CourseAssignment = require('../models/CourseAssignment');
const TimetableEntry = require('../models/TimetableEntry');
const Timetable = require('../models/Timetable');
const PGScholar = require('../models/PGScholar');
const ExamSchedule = require('../models/ExamSchedule');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const { addDays, isWeekend, format, isBefore, isAfter, startOfDay } = require('date-fns');

// Hardcoded Indian Public Holidays (Mock for now)
const INDIAN_HOLIDAYS = [
  '2024-01-26', // Republic Day
  '2024-08-15', // Independence Day
  '2024-10-02', // Gandhi Jayanti
  '2024-10-31', // Diwali
  '2024-12-25', // Christmas
];

const getValidWorkingDays = (startDate, endDate) => {
  const validDays = [];
  let currentDate = startOfDay(new Date(startDate));
  const end = startOfDay(new Date(endDate));

  while (currentDate <= end) {
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    if (!isWeekend(currentDate) && !INDIAN_HOLIDAYS.includes(dateStr)) {
      validDays.push(new Date(currentDate));
    }
    currentDate = addDays(currentDate, 1);
  }
  return validDays;
};

const getDayOfWeekStr = (date) => {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return days[date.getDay()];
};

exports.generateSchedule = async (year, assessment_type) => {
  try {
    // 1. Get Assessment Dates
    const assessmentDate = await AssessmentDate.findOne({ year, assessment_type }).sort({ createdAt: -1 });
    if (!assessmentDate) throw new Error('Assessment dates not configured for this year and type.');

    // Clear previous un-published drafts
    await ExamSchedule.deleteMany({ year, assessment_type, is_published: false });

    const validDates = getValidWorkingDays(assessmentDate.start_date, assessmentDate.end_date);
    if (validDates.length === 0) throw new Error('No valid working days in the given date range.');

    // 2. Fetch all Course Assignments for this year
    const assignments = await CourseAssignment.find({ year }).populate('course');
    if (assignments.length === 0) throw new Error('No course assignments found for this year.');

    const uniqueCourses = [...new Set(assignments.map(a => a.course._id.toString()))];

    // 3. Fetch Preferences for grouping
    const preferences = await Preference.find({ year });

    // Track state during generation
    const busyFacultyByDate = {}; // { '2024-10-01': ['facultyId1', 'facultyId2'] }
    let availablePGScholars = await PGScholar.find({ is_available: true });

    // Helper to consume PG scholars
    const getPGScholars = (dateStr, count) => {
      // In a real scenario we'd track PG scholars per date. For simplicity, we assume the pool is available fresh every day.
      // But we must not double-book them ON THE SAME DAY.
      if (!busyFacultyByDate[`pg_${dateStr}`]) busyFacultyByDate[`pg_${dateStr}`] = [];
      const usedPGsToday = busyFacultyByDate[`pg_${dateStr}`];
      
      const availableToday = availablePGScholars.filter(pg => !usedPGsToday.includes(pg._id.toString()));
      if (availableToday.length < count) {
         console.warn(`Not enough PG scholars on ${dateStr}`);
         return availableToday.slice(0, availableToday.length).map(p => p._id);
      }
      const selected = availableToday.slice(0, count).map(p => p._id);
      busyFacultyByDate[`pg_${dateStr}`].push(...selected.map(id => id.toString()));
      return selected;
    };

    // 4. Process each course
    for (const courseId of uniqueCourses) {
      // Find all batches taking this course
      const courseAssignments = assignments.filter(a => a.course._id.toString() === courseId);
      const allBatches = courseAssignments.map(a => a.batch);

      // Apply grouping preferences
      const coursePrefs = preferences.find(p => p.course.toString() === courseId);
      let groupedUnits = [];
      if (coursePrefs && coursePrefs.grouped_batches.length > 0) {
        const grouped = coursePrefs.grouped_batches;
        groupedUnits.push(grouped);
        const remainingBatches = allBatches.filter(b => !grouped.includes(b));
        remainingBatches.forEach(b => groupedUnits.push([b])); // remaining as individual units
      } else {
        // No prefs, each batch is its own unit
        allBatches.forEach(b => groupedUnits.push([b]));
      }

      // Schedule each unit
      for (const unitBatches of groupedUnits) {
        let scheduled = false;

        // Try to find a valid date
        for (const date of validDates) {
          const dateStr = format(date, 'yyyy-MM-dd');
          const dayOfWeekStr = getDayOfWeekStr(date);

          // Check Lab Conflict for all batches in the unit
          let hasLabConflict = false;
          for (const batch of unitBatches) {
            const timetable = await Timetable.findOne({ year, batch, is_active: true });
            if (timetable) {
              const labEntry = await TimetableEntry.findOne({
                timetable: timetable._id,
                day: dayOfWeekStr,
                time_slot: { $in: ['Period 1', 'Period 2'] },
                is_lab: true
              });
              if (labEntry) {
                hasLabConflict = true;
                break;
              }
            }
          }

          if (hasLabConflict) continue; // Skip this date, try next

          // Check if any batch in the unit already has an exam scheduled on this date
          let hasExamConflict = false;
          for (const batch of unitBatches) {
            const existingExam = await ExamSchedule.findOne({ year, batch, date, is_published: false });
            if (existingExam) {
              hasExamConflict = true;
              break;
            }
          }
          if (hasExamConflict) continue;

          // We found a valid date!
          if (!busyFacultyByDate[dateStr]) busyFacultyByDate[dateStr] = [];

          for (const batch of unitBatches) {
            const assignment = courseAssignments.find(a => a.batch === batch);
            const facultyId = assignment.faculty.toString();
            
            let assignedFaculty = null;
            let assignedPGs = [];

            // Faculty Clash Rule
            if (busyFacultyByDate[dateStr].includes(facultyId)) {
              // Faculty is busy! Assign 2 PG Scholars
              assignedPGs = getPGScholars(dateStr, 2);
            } else {
              // Standard: 1 Faculty + 1 PG
              assignedFaculty = facultyId;
              busyFacultyByDate[dateStr].push(facultyId); // Mark as busy
              assignedPGs = getPGScholars(dateStr, 1);
            }

            await ExamSchedule.create({
              academic_year: assignment.academic_year,
              semester: assignment.semester,
              year,
              assessment_type,
              date,
              course: courseId,
              batch,
              invigilator_faculty: assignedFaculty,
              invigilator_pg_scholars: assignedPGs,
              is_published: false
            });
          }
          scheduled = true;
          break; // Move to next unit
        }

        if (!scheduled) {
          console.warn(`Could not find a valid date for Course ${courseId}, Batches ${unitBatches.join(',')}`);
        }
      }
    }

    return await ExamSchedule.find({ year, assessment_type, is_published: false })
      .populate('course')
      .populate('invigilator_faculty')
      .populate('invigilator_pg_scholars');

  } catch (error) {
    throw error;
  }
};
