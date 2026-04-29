'use strict';
const nodemailer = require('nodemailer');

/**
 * Email Service — Development Mode
 *
 * Agar SMTP_USER/.PASS set nahi hain to Ethereal use karta hai.
 * Ethereal ek FREE fake SMTP hai — actually koi email nahi jaata
 * lekin aap preview link se email dekh sakte hain console mein.
 *
 * Production ke liye: Gmail App Password ya SendGrid use karo.
 */

let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    // Real SMTP (Gmail, SendGrid, etc.)
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    console.log('📧 Email: Using real SMTP:', process.env.SMTP_HOST);
  } else {
    // Ethereal — free fake SMTP (no signup, auto-creates test account)
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('📧 Email: Using Ethereal (fake SMTP for development)');
    console.log('   Preview emails at: https://ethereal.email');
  }

  return transporter;
};

/**
 * Core send function — logs preview URL in dev mode
 */
const sendEmail = async ({ to, subject, html }) => {
  try {
    const t = await getTransporter();
    const info = await t.sendMail({
      from: process.env.SMTP_FROM || '"SaaS LMS" <noreply@saas-lms.dev>',
      to,
      subject,
      html,
    });

    // In dev mode, log the Ethereal preview URL
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`📧 Email preview (dev): ${previewUrl}`);
    }

    return info;
  } catch (error) {
    // Email fail hone par app crash nahi hogi — sirf log hoga
    console.error('📧 Email send failed (non-critical):', error.message);
    return null;
  }
};

// ============================================================
// EMAIL TEMPLATES
// ============================================================

const sendWelcomeEmail = async (user, tenant) => {
  return sendEmail({
    to: user.email,
    subject: `Welcome to ${tenant?.name || 'the Academy'}! 🎓`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0f0e17;color:#f1f5f9;border-radius:12px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#6366f1,#0ea5e9);padding:32px;text-align:center">
          <h1 style="color:white;margin:0;font-size:28px">Welcome, ${user.name}! 🎉</h1>
        </div>
        <div style="padding:32px">
          <p style="color:#94a3b8;font-size:16px;line-height:1.7">
            You have successfully joined <strong style="color:#f1f5f9">${tenant?.name || 'our Academy'}</strong>.
          </p>
          <p style="color:#94a3b8">Start exploring courses and begin your learning journey today!</p>
          <div style="text-align:center;margin-top:32px">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/courses"
               style="background:linear-gradient(135deg,#6366f1,#4f46e5);color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600">
              Browse Courses →
            </a>
          </div>
        </div>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  return sendEmail({
    to: user.email,
    subject: 'Reset Your Password',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0f0e17;color:#f1f5f9;border-radius:12px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#6366f1,#0ea5e9);padding:32px;text-align:center">
          <h1 style="color:white;margin:0">Password Reset 🔑</h1>
        </div>
        <div style="padding:32px">
          <p style="color:#94a3b8;font-size:16px">
            Hi ${user.name}, click the button below to reset your password.
            This link expires in <strong style="color:#f1f5f9">1 hour</strong>.
          </p>
          <div style="text-align:center;margin-top:32px">
            <a href="${resetUrl}"
               style="background:linear-gradient(135deg,#6366f1,#4f46e5);color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600">
              Reset Password →
            </a>
          </div>
          <p style="color:#475569;font-size:12px;margin-top:24px">
            If you didn't request this, ignore this email.
          </p>
        </div>
      </div>
    `,
  });
};

const sendEnrollmentConfirmation = async (user, course, tenant) => {
  return sendEmail({
    to: user.email,
    subject: `🎓 Enrolled: ${course.title}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0f0e17;color:#f1f5f9;border-radius:12px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#6366f1,#0ea5e9);padding:32px;text-align:center">
          <h1 style="color:white;margin:0">Enrollment Confirmed! 🎉</h1>
        </div>
        <div style="padding:32px">
          <p style="color:#94a3b8;font-size:16px">Hi ${user.name},</p>
          <p style="color:#94a3b8">You are now enrolled in:</p>
          <div style="background:#1a1929;border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:16px;margin:16px 0">
            <h3 style="margin:0;color:#f1f5f9">${course.title}</h3>
            <p style="margin:4px 0 0;color:#94a3b8;font-size:13px">${tenant?.name || ''}</p>
          </div>
          <div style="text-align:center;margin-top:32px">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard"
               style="background:linear-gradient(135deg,#6366f1,#4f46e5);color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600">
              Start Learning →
            </a>
          </div>
        </div>
      </div>
    `,
  });
};

const sendCertificateEmail = async (user, course, certificateUrl) => {
  return sendEmail({
    to: user.email,
    subject: `🏆 Certificate: ${course.title}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0f0e17;color:#f1f5f9;border-radius:12px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#10b981,#059669);padding:32px;text-align:center">
          <h1 style="color:white;margin:0">🏆 Congratulations!</h1>
        </div>
        <div style="padding:32px">
          <p style="color:#94a3b8;font-size:16px">Hi ${user.name},</p>
          <p style="color:#94a3b8">
            You have successfully completed <strong style="color:#f1f5f9">${course.title}</strong>!
            Your certificate is ready.
          </p>
          <div style="text-align:center;margin-top:32px">
            <a href="${certificateUrl}"
               style="background:linear-gradient(135deg,#10b981,#059669);color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600">
              Download Certificate →
            </a>
          </div>
        </div>
      </div>
    `,
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendEnrollmentConfirmation,
  sendCertificateEmail,
};
