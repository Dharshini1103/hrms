// ================== Import Dependencies ==================
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");

// Import custom modules
const { User, Employee, Candidate, Attendance, Shift, Leave, Payroll, Performance, Training, Job, Request } = require("./models");
const { authenticate, authorize } = require("./middleware/auth");
const authRoutes = require("./routes/auth");

// ================== App Setup ==================
const app = express();
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(compression());
app.use(morgan("dev"));

// Rate limiter (basic protection)
const generalLimiter = rateLimit({ 
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: {
    success: false,
    message: "Too many requests, please try again later",
    code: "RATE_LIMIT_EXCEEDED"
  }
});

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

// ================== Models are imported from ./models/index.js ==================

// ================== Auth helpers are imported from ./middleware/auth.js ==================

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

// ================== Routes ==================
// Authentication routes
app.use("/api/auth", authRoutes);

// ================== HRMS Routes (secured) ==================
// Apply general rate limiting to all API routes
app.use("/api", generalLimiter);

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
      return res.json({ success: true, data: items });
    })
  );

  // Get single item
  app.get(
    `/api/${path}/:id`,
    authenticate,
    authorize(...readRoles),
    asyncHandler(async (req, res) => {
      const item = await Model.findById(req.params.id);
      if (!item) {
        return res.status(404).json({ success: false, message: "Item not found" });
      }
      return res.json({ success: true, data: item });
    })
  );

  // Create
  app.post(
    `/api/${path}`,
    authenticate,
    authorize(...writeRoles),
    asyncHandler(async (req, res) => {
      const created = await Model.create(req.body);
      return res.status(201).json({ success: true, data: created });
    })
  );

  // Update
  app.put(
    `/api/${path}/:id`,
    authenticate,
    authorize(...writeRoles),
    asyncHandler(async (req, res) => {
      const updated = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!updated) {
        return res.status(404).json({ success: false, message: "Item not found" });
      }
      return res.json({ success: true, data: updated });
    })
  );

  // Patch (compatibility with some frontend components)
  app.patch(
    `/api/${path}/:id`,
    authenticate,
    authorize(...writeRoles),
    asyncHandler(async (req, res) => {
      const updated = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!updated) {
        return res.status(404).json({ success: false, message: "Item not found" });
      }
      return res.json({ success: true, data: updated });
    })
  );

  // Delete
  app.delete(
    `/api/${path}/:id`,
    authenticate,
    authorize(...writeRoles),
    asyncHandler(async (req, res) => {
      const deleted = await Model.findByIdAndDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Item not found" });
      }
      return res.json({ success: true, message: "Item deleted successfully", data: { id: req.params.id } });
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
