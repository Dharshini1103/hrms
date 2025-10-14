const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const IS_DEV = (process.env.NODE_ENV || "development") !== "production";

function authenticateStrict(req, res, next) {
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
}

const authenticate = IS_DEV
  ? (req, res, next) => {
      if (!req.user) req.user = { id: "dev-user", role: "Admin" };
      next();
    }
  : authenticateStrict;

const authorize = (...allowed) => (req, res, next) => {
  if (!req.user || (allowed.length && !allowed.includes(req.user.role))) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }
  next();
};

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

module.exports = { authenticate, authorize, signToken };



