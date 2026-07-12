const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load env vars
dotenv.config();

// Load Models
const User = require('./models/User');
const Course = require('./models/Course');
const Faculty = require('./models/Faculty');
const CourseAssignment = require('./models/CourseAssignment');
const Timetable = require('./models/Timetable');
const TimetableEntry = require('./models/TimetableEntry');
const PGScholar = require('./models/PGScholar');

const connectDB = require('./db');

const importData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Course.deleteMany();
    await Faculty.deleteMany();
    await CourseAssignment.deleteMany();
    await Timetable.deleteMany();
    await TimetableEntry.deleteMany();
    await PGScholar.deleteMany();

    console.log('Data Cleared...');

    // 1. Users
    const salt = await bcrypt.genSalt(10);
    const hashedAdminPassword = await bcrypt.hash('admin123', salt);
    const hashedRepPassword = await bcrypt.hash('rep123', salt);

    const users = await User.insertMany([
      { username: 'admin', password: hashedAdminPassword, role: 'admin' },
      { username: 'rep_y2_n', password: hashedRepPassword, role: 'rep', year: 2, batch: 'N' },
      { username: 'rep_y2_p', password: hashedRepPassword, role: 'rep', year: 2, batch: 'P' },
    ]);

    // 2. Courses
    const courses = await Course.insertMany([
      { code: 'CS3401', name: 'Data Structures' },
      { code: 'CS3402', name: 'Database Management', is_lab_integrated: true },
      { code: 'CS3403', name: 'Operating Systems' },
      { code: 'CS3451', name: 'Data Structures Lab' },
    ]);

    // 3. Faculty
    const faculties = await Faculty.insertMany([
      { name: 'Dr. Ramesh' }, // 0
      { name: 'Dr. Suresh' }, // 1
      { name: 'Prof. Anjali' }, // 2
      { name: 'Mr. Ravi', designation: 'Lab Assistant' }, // 3
    ]);

    // 4. Course Assignments (Year 2, Batches N & P)
    const assignments = await CourseAssignment.insertMany([
      // Batch N
      { course: courses[0]._id, faculty: faculties[0]._id, batch: 'N', year: 2, academic_year: '2024-25', semester: 3 }, // Ramesh teaches DS for N
      { course: courses[1]._id, faculty: faculties[1]._id, batch: 'N', year: 2, academic_year: '2024-25', semester: 3 }, // Suresh teaches DBM for N
      { course: courses[2]._id, faculty: faculties[2]._id, batch: 'N', year: 2, academic_year: '2024-25', semester: 3 }, // Anjali teaches OS for N
      // Batch P
      { course: courses[0]._id, faculty: faculties[0]._id, batch: 'P', year: 2, academic_year: '2024-25', semester: 3 }, // Ramesh also teaches DS for P (Faculty Clash scenario!)
      { course: courses[1]._id, faculty: faculties[1]._id, batch: 'P', year: 2, academic_year: '2024-25', semester: 3 }, // Suresh teaches DBM for P
    ]);

    // 5. Timetable & Entries
    const ttN = await Timetable.create({ academic_year: '2024-25', semester: 3, year: 2, batch: 'N' });
    const ttP = await Timetable.create({ academic_year: '2024-25', semester: 3, year: 2, batch: 'P' });

    // Mock Entries: Give Batch N a lab on Monday Period 1 (so Exam CANNOT be scheduled for N on Monday)
    await TimetableEntry.insertMany([
      // Batch N: Lab on Monday P1 & P2
      { timetable: ttN._id, day: 'MON', time_slot: 'Period 1', course: courses[3]._id, faculty: faculties[0]._id, is_lab: true },
      { timetable: ttN._id, day: 'MON', time_slot: 'Period 2', course: courses[3]._id, faculty: faculties[0]._id, is_lab: true },
      
      // Batch P: Theory on Monday P1
      { timetable: ttP._id, day: 'MON', time_slot: 'Period 1', course: courses[0]._id, faculty: faculties[0]._id, is_lab: false },
    ]);

    // 6. PG Scholars
    await PGScholar.insertMany([
      { name: 'PG Student A', roll_number: 'PG01' },
      { name: 'PG Student B', roll_number: 'PG02' },
      { name: 'PG Student C', roll_number: 'PG03' },
      { name: 'PG Student D', roll_number: 'PG04' },
    ]);

    console.log('Mock Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

importData();
