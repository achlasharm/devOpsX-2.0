const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes by validating the JWT token.
 */
const protect = async (req, res, next) => {
  let token;

  // Read token from Authorization header (Bearer <token>)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized to access this route. Token missing.',
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devopsx2_secret_token_123456789');

    // Attach user to the request object
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'User not found with this token.',
      });
    }

    next();
  } catch (error) {
    console.error(`JWT verification error: ${error.message}`);
    return res.status(401).json({
      success: false,
      error: 'Not authorized to access this route. Token is invalid or expired.',
    });
  }
};

/**
 * Authorize specific roles (RBAC).
 * @param {...string} roles - Allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `User role '${req.user ? req.user.role : 'none'}' is not authorized to access this resource.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
