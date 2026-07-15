// ! Run and check if same batch diff year can get exam scheduled on the same date.. some error in index at the ExamSchedule model

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

// Load env vars
dotenv.config();

// Load Models
const User = require("./models/User");
const Course = require("./models/Course");
const Faculty = require("./models/Faculty");
const CourseAssignment = require("./models/CourseAssignment");
const Timetable = require("./models/Timetable");
const TimetableEntry = require("./models/TimetableEntry");
const PGScholar = require("./models/PGScholar");

const connectDB = require("./db");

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

    console.log("Data Cleared...");

    // 1. Users
    const salt = await bcrypt.genSalt(10);
    const hashedAdminPassword = await bcrypt.hash("admin123", salt);
    const hashedRepPassword = await bcrypt.hash("rep123", salt);

    const users = await User.insertMany([
      { username: "admin", password: hashedAdminPassword, role: "admin" },
      {
        username: "rep_y2_n",
        password: hashedRepPassword,
        role: "rep",
        year: 2,
        batch: "N",
      },
      {
        username: "rep_y2_p",
        password: hashedRepPassword,
        role: "rep",
        year: 2,
        batch: "P",
      },
    ]);

    // 2. Courses (Expanded across Years 1, 2, and 3 + Common Electives)
    const courses = await Course.insertMany([
      // Year 1 Courses (Sem 1)
      { code: "MA1101", name: "Linear Algebra & Calculus" }, // 0
      { code: "PH1102", name: "Engineering Physics", is_lab_integrated: true }, // 1
      { code: "CS1103", name: "Programming in C" }, // 2
      { code: "CS1151", name: "Programming Lab" }, // 3

      // Year 2 Courses (Sem 3)
      { code: "CS3401", name: "Data Structures" }, // 4
      { code: "CS3402", name: "Database Management", is_lab_integrated: true }, // 5
      { code: "CS3403", name: "Operating Systems" }, // 6
      { code: "CS3451", name: "Data Structures Lab" }, // 7
      { code: "CS3404", name: "Discrete Mathematics" }, // 8

      // Year 3 Courses (Sem 5)
      { code: "CS5401", name: "Artificial Intelligence" }, // 9
      { code: "CS5402", name: "Compiler Design" }, // 10
      { code: "CS5403", name: "Computer Networks" }, // 11

      // Multi-Year / Multi-Batch Shared Elective
      { code: "CS5502", name: "Cyber Security Essentials" }, // 12 (Shared across Year 3 N, P, Q)
    ]);

    // 3. Faculty (Extended for Invigilation / Paper Setter Mapping)
    const faculties = await Faculty.insertMany([
      { name: "Dr. Ramesh" }, // 0
      { name: "Dr. Suresh" }, // 1
      { name: "Prof. Anjali" }, // 2
      { name: "Mr. Ravi", designation: "Lab Assistant" }, // 3
      { name: "Dr. Kavitha" }, // 4
      { name: "Prof. Arvind" }, // 5
      { name: "Ms. Pooja", designation: "Lab Assistant" }, // 6
      { name: "Dr. Mehta" }, // 7
      { name: "Dr. Swati" }, // 8
    ]);

    // 4. Course Assignments (Years 1, 2, 3 | Batches N, P, Q)
    const assignments = await CourseAssignment.insertMany([
      // --- YEAR 1 (Batches N, P, Q) ---
      {
        course: courses[0]._id,
        faculty: faculties[8]._id,
        batch: "N",
        year: 1,
        academic_year: "2024-25",
        semester: 1,
      },
      {
        course: courses[0]._id,
        faculty: faculties[8]._id,
        batch: "P",
        year: 1,
        academic_year: "2024-25",
        semester: 1,
      },
      {
        course: courses[0]._id,
        faculty: faculties[8]._id,
        batch: "Q",
        year: 1,
        academic_year: "2024-25",
        semester: 1,
      }, // Dr. Swati teaches Math to all Year 1

      // --- YEAR 2 (Batches N, P, Q) ---
      {
        course: courses[4]._id,
        faculty: faculties[0]._id,
        batch: "N",
        year: 2,
        academic_year: "2024-25",
        semester: 3,
      }, // Ramesh -> DS (Batch N)
      {
        course: courses[4]._id,
        faculty: faculties[0]._id,
        batch: "P",
        year: 2,
        academic_year: "2024-25",
        semester: 3,
      }, // Ramesh -> DS (Batch P)
      {
        course: courses[4]._id,
        faculty: faculties[7]._id,
        batch: "Q",
        year: 2,
        academic_year: "2024-25",
        semester: 3,
      }, // Mehta -> DS (Batch Q)

      {
        course: courses[5]._id,
        faculty: faculties[1]._id,
        batch: "N",
        year: 2,
        academic_year: "2024-25",
        semester: 3,
      }, // Suresh -> DBM (Batch N)
      {
        course: courses[5]._id,
        faculty: faculties[1]._id,
        batch: "P",
        year: 2,
        academic_year: "2024-25",
        semester: 3,
      }, // Suresh -> DBM (Batch P)
      {
        course: courses[5]._id,
        faculty: faculties[1]._id,
        batch: "Q",
        year: 2,
        academic_year: "2024-25",
        semester: 3,
      }, // Suresh -> DBM (Batch Q)

      // --- YEAR 3 (Batches N, P, Q) ---
      {
        course: courses[9]._id,
        faculty: faculties[4]._id,
        batch: "N",
        year: 3,
        academic_year: "2024-25",
        semester: 5,
      }, // Kavitha -> AI
      {
        course: courses[9]._id,
        faculty: faculties[4]._id,
        batch: "P",
        year: 3,
        academic_year: "2024-25",
        semester: 5,
      }, // Kavitha -> AI
      {
        course: courses[9]._id,
        faculty: faculties[4]._id,
        batch: "Q",
        year: 3,
        academic_year: "2024-25",
        semester: 5,
      }, // Kavitha -> AI

      // ASSESSMENT SHARING SETUP: Prof. Arvind teaches the common elective to all Year 3 batches
      {
        course: courses[12]._id,
        faculty: faculties[5]._id,
        batch: "N",
        year: 3,
        academic_year: "2024-25",
        semester: 5,
      },
      {
        course: courses[12]._id,
        faculty: faculties[5]._id,
        batch: "P",
        year: 3,
        academic_year: "2024-25",
        semester: 5,
      },
      {
        course: courses[12]._id,
        faculty: faculties[5]._id,
        batch: "Q",
        year: 3,
        academic_year: "2024-25",
        semester: 5,
      },
    ]);

    // 5. Timetables (3 Years x 3 Batches = 9 Timetable Configurations)
    const tt1N = await Timetable.create({
      academic_year: "2024-25",
      semester: 1,
      year: 1,
      batch: "N",
    });
    const tt1P = await Timetable.create({
      academic_year: "2024-25",
      semester: 1,
      year: 1,
      batch: "P",
    });
    const tt1Q = await Timetable.create({
      academic_year: "2024-25",
      semester: 1,
      year: 1,
      batch: "Q",
    });

    const tt2N = await Timetable.create({
      academic_year: "2024-25",
      semester: 3,
      year: 2,
      batch: "N",
    });
    const tt2P = await Timetable.create({
      academic_year: "2024-25",
      semester: 3,
      year: 2,
      batch: "P",
    });
    const tt2Q = await Timetable.create({
      academic_year: "2024-25",
      semester: 3,
      year: 2,
      batch: "Q",
    });

    const tt3N = await Timetable.create({
      academic_year: "2024-25",
      semester: 5,
      year: 3,
      batch: "N",
    });
    const tt3P = await Timetable.create({
      academic_year: "2024-25",
      semester: 5,
      year: 3,
      batch: "P",
    });
    const tt3Q = await Timetable.create({
      academic_year: "2024-25",
      semester: 5,
      year: 3,
      batch: "Q",
    });

    // 6. Timetable Entries (Class commitments blocking Assessment Slots)
    await TimetableEntry.insertMany([
      // =========================================================================
      // ASSESSMENT CLASH 1: The Lab Block Lockout
      // Batch 2N has a continuous practical block on MON P1-P2.
      // Assessment Scheduler constraint: Cannot schedule a written mid-term or quiz here.
      // =========================================================================
      {
        timetable: tt2N._id,
        day: "MON",
        time_slot: "Period 1",
        course: courses[7]._id,
        faculty: faculties[0]._id,
        is_lab: true,
      },
      {
        timetable: tt2N._id,
        day: "MON",
        time_slot: "Period 2",
        course: courses[7]._id,
        faculty: faculties[0]._id,
        is_lab: true,
      },

      // =========================================================================
      // ASSESSMENT CLASH 2: Common Course / Split Schedule Clash
      // Course CS5502 (Cyber Security) is shared across Year 3 Batches N, P, and Q.
      // To prevent cheating, their assessment MUST happen at the exact same slot.
      // However, Batch 3Q has a regular core class on TUE P3, while 3N and 3P are free.
      // Scheduler must reject TUE P3 for the shared assessment because 3Q is blocked.
      // =========================================================================
      {
        timetable: tt3Q._id,
        day: "TUE",
        time_slot: "Period 3",
        course: courses[10]._id,
        faculty: faculties[7]._id,
        is_lab: false,
      }, // Compiler class blocks 3Q

      // =========================================================================
      // ASSESSMENT CLASH 3: Faculty Evaluator / Invigilator Overlap
      // Dr. Suresh is taking a regular lecture for Batch 2P on WED P2.
      // Scheduler constraint: Dr. Suresh CANNOT invigilate an assessment for 2N or 2Q on WED P2.
      // =========================================================================
      {
        timetable: tt2P._id,
        day: "WED",
        time_slot: "Period 2",
        course: courses[5]._id,
        faculty: faculties[1]._id,
        is_lab: false,
      },

      // =========================================================================
      // ASSESSMENT CLASH 4: Multi-Year Room/Lab Asset Clash
      // Year 1 Batch N is assigned to the Programming Lab on THU P1-P2.
      // Scheduler constraint: That shared physical computing lab space is unavailable
      // for Year 2 or Year 3 practical/lab exams during this window.
      // =========================================================================
      {
        timetable: tt1N._id,
        day: "THU",
        time_slot: "Period 1",
        course: courses[3]._id,
        faculty: faculties[3]._id,
        is_lab: true,
      },
      {
        timetable: tt1N._id,
        day: "THU",
        time_slot: "Period 2",
        course: courses[3]._id,
        faculty: faculties[3]._id,
        is_lab: true,
      },

      // Standard non-clashing class baselines across other days
      {
        timetable: tt1P._id,
        day: "MON",
        time_slot: "Period 1",
        course: courses[0]._id,
        faculty: faculties[8]._id,
        is_lab: false,
      },
      {
        timetable: tt2Q._id,
        day: "MON",
        time_slot: "Period 4",
        course: courses[6]._id,
        faculty: faculties[2]._id,
        is_lab: false,
      },
      {
        timetable: tt3N._id,
        day: "FRI",
        time_slot: "Period 2",
        course: courses[9]._id,
        faculty: faculties[4]._id,
        is_lab: false,
      },
    ]);

    // 7. PG Scholars (Available for Invigilation/Proctoring duties)
    await PGScholar.insertMany([
      { name: "PG Student A", roll_number: "PG01" },
      { name: "PG Student B", roll_number: "PG02" },
      { name: "PG Student C", roll_number: "PG03" },
      { name: "PG Student D", roll_number: "PG04" },
      { name: "PG Student E", roll_number: "PG05" },
      { name: "PG Student F", roll_number: "PG06" },
    ]);
    console.log("Mock Data Imported!");
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

importData();
