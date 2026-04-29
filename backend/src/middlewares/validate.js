const { validationResult } = require('express-validator');

/**
 * Middleware to check for validation errors from express-validator.
 * Returns a 422 Unprocessable Entity if there are errors.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed.',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

module.exports = { validate };
