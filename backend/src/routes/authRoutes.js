const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate');

// Input validation rules
const registerValidation = [
  body('institute_name').trim().isLength({ min: 3 }).withMessage('Institute name must be at least 3 characters.'),
  body('subdomain').trim().isLowercase().isAlphanumeric().isLength({ min: 3, max: 30 })
    .withMessage('Subdomain must be 3–30 alphanumeric lowercase characters.'),
  body('admin_email').isEmail().withMessage('Valid email is required.'),
  body('admin_password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('admin_name').trim().isLength({ min: 2 }).withMessage('Name is required.'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

// Routes
router.post('/register-tenant', registerValidation, validate, authController.registerTenant);
router.post('/login', loginValidation, validate, authController.login);
router.post('/forgot-password', body('email').isEmail(), validate, authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.get('/me', verifyToken, authController.getMe);

module.exports = router;
