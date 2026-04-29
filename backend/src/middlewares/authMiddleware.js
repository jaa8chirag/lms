const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * verifyToken: Verifies JWT and attaches user to req.user.
 */
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No authentication token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash', 'email_verify_token', 'password_reset_token'] },
    });

    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'User not found or account is inactive.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

/**
 * authorize: Role-based access control middleware.
 * Usage: authorize('org_admin', 'instructor')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to access this resource.' });
    }
    next();
  };
};

/**
 * optionalAuth: Attaches user to req.user if token is present, but doesn't block the request.
 * Used for public routes that need to know if the user is logged in (e.g., to show "Enrolled" button).
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.id, { attributes: { exclude: ['password_hash'] } });
      if (user) req.user = user;
    }
  } catch (_) {
    // Silently ignore invalid tokens for optional auth
  }
  next();
};

module.exports = { verifyToken, authorize, optionalAuth };
