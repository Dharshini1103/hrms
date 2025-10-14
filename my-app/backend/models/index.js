const mongoose = require("mongoose");

// User
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["Employee", "HR", "Admin"], default: "Employee", index: true },
  },
  { timestamps: true }
);
const User = mongoose.model("User", userSchema);

// Employee
const EmployeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, default: "Employee" },
    department: { type: String, default: "" },
    manager: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    emergency: { type: String, default: "" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    document: { type: String, default: "" },
    documentName: { type: String, default: "" },
  },
  { timestamps: true }
);
const Employee = mongoose.model("Employee", EmployeeSchema);

// Candidate
const CandidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    position: { type: String, required: true },
    status: { type: String, default: "Applied" },
    interviewDate: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);
const Candidate = mongoose.model("Candidate", CandidateSchema);

// Attendance
const AttendanceSchema = new mongoose.Schema(
  {
    employee: { type: String, required: true },
    date: { type: String, required: true },
    clockIn: { type: String, default: "" },
    clockOut: { type: String, default: "" },
  },
  { timestamps: true }
);
const Attendance = mongoose.model("Attendance", AttendanceSchema);

// Shift
const ShiftSchema = new mongoose.Schema(
  {
    employee: { type: String, required: true },
    shift: { type: String, required: true },
    start: { type: String, default: "" },
    end: { type: String, default: "" },
  },
  { timestamps: true }
);
const Shift = mongoose.model("Shift", ShiftSchema);

// Leave
const LeaveSchema = new mongoose.Schema(
  {
    employee: { type: String, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    reason: { type: String, default: "" },
    status: { type: String, default: "Pending" },
    attendance: { type: String, default: "N/A" },
  },
  { timestamps: true }
);
const Leave = mongoose.model("Leave", LeaveSchema);

// Payroll
const PayrollSchema = new mongoose.Schema(
  {
    employee: { type: String, required: true },
    basic: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    attendanceImpact: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  { timestamps: true }
);
const Payroll = mongoose.model("Payroll", PayrollSchema);

// Performance
const PerformanceSchema = new mongoose.Schema(
  {
    employee: { type: String, required: true },
    goals: { type: String, default: "" },
    rating: { type: String, default: "Not Rated" },
    recommendation: { type: String, default: "No Recommendation" },
  },
  { timestamps: true }
);
const Performance = mongoose.model("Performance", PerformanceSchema);

// Training
const TrainingSchema = new mongoose.Schema(
  {
    employee: { type: String, required: true },
    trainingName: { type: String, required: true },
    status: { type: String, default: "Assigned" },
    mandatory: { type: String, default: "No" },
    score: { type: String, default: "Not Evaluated" },
  },
  { timestamps: true }
);
const Training = mongoose.model("Training", TrainingSchema);

// Job
const JobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    department: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);
const Job = mongoose.model("Job", JobSchema);

// Request
const RequestSchema = new mongoose.Schema(
  {
    employee: { type: String, required: true },
    request: { type: String, required: true },
    status: { type: String, default: "Pending" },
    attendance: { type: String, default: "N/A" },
  },
  { timestamps: true }
);
const Request = mongoose.model("Request", RequestSchema);

module.exports = {
  User,
  Employee,
  Candidate,
  Attendance,
  Shift,
  Leave,
  Payroll,
  Performance,
  Training,
  Job,
  Request,
};



