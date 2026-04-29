const crypto = require('crypto');
const { Payment, Enrollment, Course, Coupon, User } = require('../models');
const { generateInvoice } = require('../services/pdfService');
const { sendEnrollmentConfirmation } = require('../services/emailService');
const { createNotification } = require('../services/notificationService');

// Razorpay — only initialize if keys are set
let razorpay = null;
try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    const Razorpay = require('razorpay');
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    console.log('💳 Razorpay initialized');
  } else {
    console.log('⚠️  Razorpay keys not set — paid courses will be disabled');
  }
} catch (e) {
  console.log('⚠️  Razorpay package not installed — paid courses disabled');
}


/**
 * POST /api/payments/razorpay/create-order
 * Creates a Razorpay order for paid course checkout.
 * If course is free OR Razorpay not configured → enrolls directly.
 */
const createRazorpayOrder = async (req, res) => {
  try {
    const { course_id, coupon_code } = req.body;
    const student = req.user;

    const course = await Course.findOne({
      where: { id: course_id, tenant_id: req.tenant.id, status: 'published' },
    });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    // Already enrolled?
    const existing = await Enrollment.findOne({ where: { course_id, student_id: student.id } });
    if (existing) return res.status(409).json({ success: false, message: 'Already enrolled in this course.' });

    let amount = parseFloat(course.price);
    let discountAmount = 0;
    let couponId = null;

    // Apply coupon if provided
    if (coupon_code) {
      const coupon = await Coupon.findOne({
        where: { tenant_id: req.tenant.id, code: coupon_code.toUpperCase(), is_active: true },
      });
      if (coupon && !(coupon.max_uses > 0 && coupon.used_count >= coupon.max_uses)) {
        discountAmount = coupon.discount_type === 'percentage'
          ? (amount * coupon.discount_value) / 100
          : coupon.discount_value;
        discountAmount = Math.min(discountAmount, amount);
        couponId = coupon.id;
      }
    }

    const finalAmount = Math.max(0, amount - discountAmount);

    // Free course OR full discount → enroll directly (no payment needed)
    if (finalAmount === 0 || course.is_free) {
      const payment = await Payment.create({
        tenant_id: req.tenant.id, student_id: student.id, course_id,
        amount: 0, gateway: 'manual', status: 'completed',
        coupon_id: couponId, discount_amount: discountAmount,
      });
      await Enrollment.create({
        tenant_id: req.tenant.id, course_id, student_id: student.id,
        payment_id: payment.id, enrollment_type: 'free',
      });
      await Course.increment('total_students', { where: { id: course_id } });
      await createNotification(student.id, 'Welcome to ' + course.title, 'You have been successfully enrolled.', 'success', `/dashboard`);
      return res.json({ success: true, enrolled: true, message: 'Enrolled successfully!' });
    }

    // Razorpay not configured → return error with helpful message
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: 'Payment gateway not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env to accept payments.',
      });
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: Math.round(finalAmount * 100), // paise
      currency: course.currency || 'INR',
      receipt: `course_${course_id.slice(0, 8)}_${student.id.slice(0, 8)}`,
      notes: { course_id, student_id: student.id, tenant_id: req.tenant.id },
    });

    // Pre-create pending payment record
    await Payment.create({
      tenant_id: req.tenant.id, student_id: student.id, course_id,
      amount: finalAmount, currency: course.currency || 'INR',
      gateway: 'razorpay', gateway_order_id: order.id,
      status: 'pending', coupon_id: couponId, discount_amount: discountAmount,
    });

    res.json({
      success: true,
      order_id: order.id,
      amount: finalAmount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID,
      course_name: course.title,
    });
  } catch (error) {
    console.error('Create Razorpay order error:', error);
    res.status(500).json({ success: false, message: 'Failed to create payment order.' });
  }
};

/**
 * POST /api/payments/razorpay/verify
 * Verifies Razorpay signature and enrolls the student.
 */
const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, course_id } = req.body;

    // Cryptographic signature verification (prevents fraud)
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed. Invalid signature.' });
    }

    const payment = await Payment.findOne({ where: { gateway_order_id: razorpay_order_id, status: 'pending' } });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment record not found.' });

    await payment.update({ gateway_payment_id: razorpay_payment_id, status: 'completed' });

    if (payment.coupon_id) {
      await Coupon.increment('used_count', { where: { id: payment.coupon_id } });
    }

    const enrollment = await Enrollment.create({
      tenant_id: req.tenant.id,
      course_id: payment.course_id,
      student_id: payment.student_id,
      payment_id: payment.id,
      enrollment_type: 'paid',
    });

    await Course.increment('total_students', { where: { id: payment.course_id } });

    // Generate invoice PDF and send email (both non-fatal)
    try {
      const student = await User.findByPk(payment.student_id);
      const course = await Course.findByPk(payment.course_id);
      const invoiceUrl = await generateInvoice({ payment, student, course, tenant: req.tenant });
      await payment.update({ invoice_url: invoiceUrl });
      await sendEnrollmentConfirmation(student, course, req.tenant);
      await createNotification(student.id, 'Enrollment Confirmed!', 'Welcome to ' + course.title + '. Your journey starts here.', 'success', `/dashboard`);
    } catch (emailErr) {
      console.warn('Invoice/email failed (non-critical):', emailErr.message);
    }

    res.json({ success: true, message: 'Payment verified! You are now enrolled.', enrollment_id: enrollment.id });
  } catch (error) {
    console.error('Verify Razorpay payment error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed.' });
  }
};

/**
 * POST /api/payments/stripe/webhook
 * Stub — returns 200 so server doesn't crash when Stripe is not configured.
 */
const stripeWebhook = async (req, res) => {
  console.log('⚠️  Stripe webhook received but Stripe is not configured.');
  res.json({ received: true });
};

/**
 * POST /api/payments/stripe/create-intent
 * Stub — returns a helpful error when Stripe is not configured.
 */
const createStripePaymentIntent = async (req, res) => {
  res.status(503).json({
    success: false,
    message: 'Stripe is not configured. Use Razorpay for payments.',
  });
};

module.exports = { createRazorpayOrder, verifyRazorpayPayment, createStripePaymentIntent, stripeWebhook };
