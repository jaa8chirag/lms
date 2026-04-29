const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { User, Tenant, WebsiteSettings, Page, SaasPlan } = require('../models');
const { sendWelcomeEmail, sendPasswordResetEmail } = require('../services/emailService');

/**
 * Generates a signed JWT access token
 */
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role, tenant_id: user.tenant_id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * POST /api/auth/register-tenant
 * Creates a new tenant (coaching institute) + its org admin user.
 * Called from the main SaaS landing page signup.
 */
const registerTenant = async (req, res) => {
  try {
    const { institute_name, subdomain, admin_name, admin_email, admin_password, plan_slug } = req.body;

    // 1. Check if subdomain is available
    const existingTenant = await Tenant.findOne({ where: { subdomain } });
    if (existingTenant) {
      return res.status(409).json({ success: false, message: 'This subdomain is already taken. Please choose another.' });
    }

    // 2. Check if plan exists
    const plan = await SaasPlan.findOne({ where: { slug: plan_slug || 'starter' } });

    // 3. Create the Tenant record
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + (plan?.trial_days || 14));

    const tenant = await Tenant.create({
      name: institute_name,
      subdomain: subdomain.toLowerCase().trim(),
      plan_id: plan?.id,
      status: 'trial',
      trial_ends_at: trialEndsAt,
    });

    // 4. Create the org admin user
    const passwordHash = await bcrypt.hash(admin_password, 12);
    const admin = await User.create({
      tenant_id: tenant.id,
      name: admin_name,
      email: admin_email.toLowerCase(),
      password_hash: passwordHash,
      role: 'org_admin',
      is_email_verified: false,
      email_verify_token: uuidv4(),
    });

    // 5. Auto-generate default website settings
    await WebsiteSettings.create({
      tenant_id: tenant.id,
      meta_title: institute_name,
      meta_description: `Welcome to ${institute_name} - Your Online Learning Platform`,
    });

    // 6. Create default home page
    await Page.create({
      tenant_id: tenant.id,
      title: 'Home',
      slug: 'home',
      is_published: true,
      sections: [
        { type: 'HeroSection', is_visible: true, props: { headline: `Welcome to ${institute_name}`, subtext: 'Empower your learning journey with us.', buttonText: 'Explore Courses', buttonLink: '/courses' } },
        { type: 'FeaturedCourses', is_visible: true, props: { title: 'Our Popular Courses', count: 3 } },
        { type: 'TestimonialsSection', is_visible: true, props: { title: 'What Our Students Say', testimonials: [] } },
        { type: 'ContactSection', is_visible: true, props: { title: 'Get In Touch' } },
      ],
    });

    // 7. Send welcome email (non-blocking, failure won't break signup)
    sendWelcomeEmail(admin, tenant).catch(() => {});

    const token = generateAccessToken(admin);

    res.status(201).json({
      success: true,
      message: 'Academy created successfully! Please verify your email.',
      token,
      user: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
      tenant: { id: tenant.id, name: tenant.name, subdomain: tenant.subdomain, status: tenant.status },
    });
  } catch (error) {
    console.error('Register tenant error:', error);
    res.status(500).json({ success: false, message: 'Failed to create academy. Please try again.' });
  }
};

/**
 * POST /api/auth/login
 * Universal login for all roles. Tenant is resolved from req.tenant by middleware.
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const tenantId = req.tenant?.id || null;

    const { Op } = require('sequelize');
    const user = await User.findOne({
      where: {
        email: email.toLowerCase(),
        [Op.or]: [
          tenantId ? { tenant_id: tenantId } : { tenant_id: null },
          { role: 'super_admin' }
        ]
      }
    });


    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Update last login timestamp
    await user.update({ last_login_at: new Date() });

    const token = generateAccessToken(user);

    // LOG ACTIVITY
    const { logActivity } = require('../services/loggingService');
    logActivity({ ...req, user }, 'LOGIN', { role: user.role });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
        tenant_id: user.tenant_id,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

/**
 * POST /api/auth/forgot-password
 * Sends a password reset link to the user's email.
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email: email.toLowerCase(), tenant_id: req.tenant?.id } });

    // Always return success to prevent email enumeration attacks
    if (!user) {
      return res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });
    }

    const resetToken = uuidv4();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await user.update({ password_reset_token: resetToken, password_reset_expires: resetExpires });

    sendPasswordResetEmail(user, resetToken).catch(() => {});

    res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: 'Failed to send reset email.' });
  }
};

/**
 * POST /api/auth/reset-password
 * Validates token and updates the password.
 */
const resetPassword = async (req, res) => {
  try {
    const { token, new_password } = req.body;
    const user = await User.findOne({
      where: {
        password_reset_token: token,
      },
    });

    if (!user || !user.password_reset_expires || user.password_reset_expires < new Date()) {
      return res.status(400).json({ success: false, message: 'Reset token is invalid or has expired.' });
    }

    const passwordHash = await bcrypt.hash(new_password, 12);
    await user.update({
      password_hash: passwordHash,
      password_reset_token: null,
      password_reset_expires: null,
    });

    res.json({ success: true, message: 'Password has been reset successfully. You can now log in.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash', 'email_verify_token', 'password_reset_token', 'password_reset_expires'] },
    });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch user profile.' });
  }
};

module.exports = { registerTenant, login, forgotPassword, resetPassword, getMe };
