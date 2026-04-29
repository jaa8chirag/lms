const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { verifyToken } = require('../middlewares/authMiddleware');

// Stripe webhook needs raw body — must be before express.json()
// Registered separately in server.js

// POST /api/payments/razorpay/create-order
router.post('/razorpay/create-order', verifyToken, paymentController.createRazorpayOrder);

// POST /api/payments/razorpay/verify
router.post('/razorpay/verify', verifyToken, paymentController.verifyRazorpayPayment);

// POST /api/payments/stripe/create-intent
router.post('/stripe/create-intent', verifyToken, paymentController.createStripePaymentIntent);

module.exports = router;
