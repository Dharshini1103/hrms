// ================== Import Dependencies ==================
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");

// ================== App Setup ==================
const app = express();
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(compression());
app.use(morgan("dev"));

// Rate limiter (basic protection)
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
const IS_DEV = (process.env.NODE_ENV || "development") !== "production";

// ================== Utilities ==================
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const respond = (res, data, status = 200) => res.status(status).json({ success: true, data });

// ================== MongoDB Connection ==================
const DEFAULT_MONGO_URI = "mongodb://127.0.0.1:27017/hrms";
const ENV_MONGO_URI = (process.env.MONGO_URI || "").trim();
const MONGO_URI = /^(mongodb(\+srv)?:\/\/)/.test(ENV_MONGO_URI) ? ENV_MONGO_URI : DEFAULT_MONGO_URI;
if (!/^(mongodb(\+srv)?:\/\/)/.test(ENV_MONGO_URI) && ENV_MONGO_URI) {
  console.warn("Invalid MONGO_URI provided. Falling back to default localhost URI.");
}
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ================== Schemas & Models ==================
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

// ================== Auth Helpers ==================
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

const authenticateStrict = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ success: false, message: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (e) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};

const authorize = (...allowed) => (req, res, next) => {
  if (!req.user || (allowed.length && !allowed.includes(req.user.role))) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }
  next();
};

// In development, allow requests without auth for easier local testing and attach a default user
const authenticate = IS_DEV
  ? (req, res, next) => {
      if (!req.user) {
        req.user = { id: "dev-user", role: "Admin" };
      }
      next();
    }
  : authenticateStrict;

// Legacy route compatibility: remap "/<resource>" to "/api/<resource>"
const legacyResources = [
  "employees",
  "candidates",
  "attendance",
  "shifts",
  "leaves",
  "payrolls",
  "performances",
  "trainings",
  "jobs",
  "requests",
];
app.use((req, res, next) => {
  if (!req.path.startsWith("/api/")) {
    const match = legacyResources.find((r) => req.path.startsWith(`/` + r));
    if (match) {
      req.url = `/api${req.url}`;
    }
  }
  next();
});

// ================== Auth Routes ==================
app.post(
  "/api/register",
  authLimiter,
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role });
    const token = signToken(user);
    return res
      .status(201)
      .json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  })
);

app.post(
  "/api/login",
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ success: false, message: "User not found" });

    if (typeof user.password !== "string" || user.password.length === 0) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ success: false, message: "Invalid credentials" });

    if (user.role !== role) return res.status(403).json({ success: false, message: "Role mismatch" });

    const token = signToken(user);
    return res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  })
);

// ================== HRMS Routes (secured) ==================
// Helper CRUD creators
const createCrudRoutes = (path, Model, options = {}) => {
  const { readRoles = ["Employee", "HR", "Admin"], writeRoles = ["HR", "Admin"] } = options;

  // List
  app.get(
    `/api/${path}`,
    authenticate,
    authorize(...readRoles),
    asyncHandler(async (req, res) => {
      const items = await Model.find();
      return res.json(items);
    })
  );

  // Create
  app.post(
    `/api/${path}`,
    authenticate,
    authorize(...writeRoles),
    asyncHandler(async (req, res) => {
      const created = await Model.create(req.body);
      return res.status(201).json(created);
    })
  );

  // Update
  app.put(
    `/api/${path}/:id`,
    authenticate,
    authorize(...writeRoles),
    asyncHandler(async (req, res) => {
      const updated = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json(updated);
    })
  );

  // Patch (compatibility with some frontend components)
  app.patch(
    `/api/${path}/:id`,
    authenticate,
    authorize(...writeRoles),
    asyncHandler(async (req, res) => {
      const updated = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json(updated);
    })
  );

  // Delete
  app.delete(
    `/api/${path}/:id`,
    authenticate,
    authorize(...writeRoles),
    asyncHandler(async (req, res) => {
      await Model.findByIdAndDelete(req.params.id);
      return res.json({ id: req.params.id });
    })
  );
};

createCrudRoutes("employees", Employee);
createCrudRoutes("candidates", Candidate);
createCrudRoutes("attendance", Attendance);
createCrudRoutes("shifts", Shift);
createCrudRoutes("leaves", Leave);
createCrudRoutes("payrolls", Payroll);
createCrudRoutes("performances", Performance);
createCrudRoutes("trainings", Training);
createCrudRoutes("jobs", Job);
createCrudRoutes("requests", Request);

// ================== Health Check ==================
app.get("/api/health", (req, res) => res.json({ success: true, status: "ok" }));

// ================== Error Handling ==================
// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Not Found" });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({ success: false, message: err.message || "Server error" });
});

// ================== Start Server ==================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
