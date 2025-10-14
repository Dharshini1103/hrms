const express = require("express");
const { buildCrudRouter } = require("./crudFactory");
const { authenticate, authorize, signToken } = require("../middleware/auth");
const bcrypt = require("bcryptjs");
const { User, Employee, Candidate, Attendance, Shift, Leave, Payroll, Performance, Training, Job, Request } = require("../models");
const rateLimit = require("express-rate-limit");

const router = express.Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });

// Auth
router.post("/register", authLimiter, async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ message: "All fields are required" });
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "User already exists" });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role });
    const token = signToken(user);
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  } catch (e) {
    next(e);
  }
});

router.post("/login", authLimiter, async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role) return res.status(400).json({ message: "All fields are required" });
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (typeof user.password !== "string" || user.password.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });
    if (user.role !== role) return res.status(403).json({ message: "Role mismatch" });
    const token = signToken(user);
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  } catch (e) {
    next(e);
  }
});

// CRUD Mounts
router.use("/employees", buildCrudRouter(Employee));
router.use("/candidates", buildCrudRouter(Candidate));
router.use("/attendance", buildCrudRouter(Attendance));
router.use("/shifts", buildCrudRouter(Shift));
router.use("/leaves", buildCrudRouter(Leave));
router.use("/payrolls", buildCrudRouter(Payroll));
router.use("/performances", buildCrudRouter(Performance));
router.use("/trainings", buildCrudRouter(Training));
router.use("/jobs", buildCrudRouter(Job));
router.use("/requests", buildCrudRouter(Request));

module.exports = router;



