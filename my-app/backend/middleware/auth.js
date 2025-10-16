const { 
  verifyToken, 
  extractToken, 
  generateToken, 
  generateRefreshToken,
  IS_DEV 
} = require("../config/auth");

/**
 * Strict authentication middleware - validates JWT token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const authenticateStrict = (req, res, next) => {
  try {
    const token = extractToken(req.headers.authorization);
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "Access token required",
        code: "NO_TOKEN"
      });
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    let message = "Invalid token";
    let code = "INVALID_TOKEN";
    
    if (error.name === "TokenExpiredError") {
      message = "Token expired";
      code = "TOKEN_EXPIRED";
    } else if (error.name === "JsonWebTokenError") {
      message = "Malformed token";
      code = "MALFORMED_TOKEN";
    }
    
    return res.status(401).json({ 
      success: false, 
      message,
      code
    });
  }
};

/**
 * Development authentication middleware - bypasses auth in dev mode
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const authenticateDev = (req, res, next) => {
  if (!req.user) {
    req.user = { 
      id: "dev-user", 
      role: "Admin",
      email: "dev@example.com",
      name: "Development User"
    };
  }
  next();
};

/**
 * Main authentication middleware - switches between strict and dev based on environment
 */
const authenticate = IS_DEV ? authenticateDev : authenticateStrict;

/**
 * Role-based authorization middleware
 * @param {...string} allowedRoles - Roles allowed to access the route
 * @returns {Function} Express middleware function
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: "Authentication required",
      code: "AUTH_REQUIRED"
    });
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ 
      success: false, 
      message: `Access denied. Required roles: ${allowedRoles.join(", ")}`,
      code: "INSUFFICIENT_PERMISSIONS",
      userRole: req.user.role
    });
  }

  next();
};

/**
 * Optional authentication middleware - doesn't fail if no token provided
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const authenticateOptional = (req, res, next) => {
  try {
    const token = extractToken(req.headers.authorization);
    
    if (token) {
      const decoded = verifyToken(token);
      req.user = decoded;
    }
    
    next();
  } catch (error) {
    // In optional auth, we don't fail on invalid tokens
    next();
  }
};

/**
 * Generate tokens for user
 * @param {Object} user - User object
 * @returns {Object} Object containing access and refresh tokens
 */
const generateTokens = (user) => {
  const accessToken = generateToken(user);
  const refreshToken = generateRefreshToken(user);
  
  return {
    accessToken,
    refreshToken,
    tokenType: "Bearer",
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  };
};

/**
 * Validate user permissions for specific resource
 * @param {string} resource - Resource being accessed
 * @param {string} action - Action being performed (read, write, delete)
 * @returns {Function} Express middleware function
 */
const validateResourceAccess = (resource, action = "read") => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: "Authentication required" 
      });
    }

    // Admin has access to everything
    if (req.user.role === "Admin") {
      return next();
    }

    // HR has read/write access to most resources
    if (req.user.role === "HR" && action !== "delete") {
      return next();
    }

    // Employee can only read their own data
    if (req.user.role === "Employee") {
      if (action === "read" && req.params.id === req.user.id) {
        return next();
      }
      return res.status(403).json({ 
        success: false, 
        message: "Access denied to this resource" 
      });
    }

    next();
  };
};

module.exports = { 
  authenticate, 
  authenticateStrict,
  authenticateOptional,
  authorize, 
  generateTokens,
  validateResourceAccess
};



