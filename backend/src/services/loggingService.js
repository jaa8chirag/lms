const { ActivityLog } = require('../models');

/**
 * Logs a user action to the database.
 * @param {Object} req - Express request object
 * @param {string} action - Action name (e.g., 'LOGIN', 'QUIZ_CHEATING')
 * @param {Object} details - Additional metadata
 */
const logActivity = async (req, action, details = {}) => {
  try {
    await ActivityLog.create({
      tenant_id: req.tenant?.id,
      user_id: req.user?.id,
      action,
      details,
      ip_address: req.ip,
      user_agent: req.headers['user-agent']
    });
  } catch (error) {
    console.error('Logging error:', error);
  }
};

module.exports = { logActivity };
