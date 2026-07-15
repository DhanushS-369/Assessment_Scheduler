const mongoose = require("mongoose");

const examScheduleSchema = new mongoose.Schema(
  {
    academic_year: {
      type: String,
      required: true,
    },
    semester: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      enum: [1, 2, 3, 4],
      required: true,
    },
    assessment_type: {
      type: Number,
      enum: [1, 2],
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    time_slot: {
      type: String,
      default: "Periods 1 & 2", // Fixed as per rules
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    batch: {
      type: String,
      enum: ["N", "P", "Q"],
      required: true,
    },
    invigilator_faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Faculty",
    },
    invigilator_pg_scholars: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PGScholar",
      },
    ],
    is_published: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// A batch can only have one exam at a time.
examScheduleSchema.index(
  { year: 1, date: 1, batch: 1, time_slot: 1, is_published: 1 },
  { unique: true },
);

module.exports = mongoose.model("ExamSchedule", examScheduleSchema);
