const { User, Course, Enrollment, Payment, Coupon, Tenant } = require('../models');
const { Op } = require('sequelize');

/**
 * GET /api/admin/dashboard
 * Summary stats for the Coaching Owner.
 */
const getAdminDashboard = async (req, res) => {
  try {
    const tenantId = req.tenant.id;

    const [totalStudents, totalInstructors, totalCourses, revenueData] = await Promise.all([
      User.count({ where: { tenant_id: tenantId, role: 'student' } }),
      User.count({ where: { tenant_id: tenantId, role: 'instructor' } }),
      Course.count({ where: { tenant_id: tenantId } }),
      Payment.findAll({
        attributes: [[require('sequelize').fn('SUM', require('sequelize').col('amount')), 'total']],
        where: { tenant_id: tenantId, status: 'completed' },
        raw: true
      })
    ]);

    // Recent Enrollments
    const recentEnrollments = await Enrollment.findAll({
      where: { tenant_id: tenantId },
      include: [
        { model: User, as: 'student', attributes: ['name', 'email'] },
        { model: Course, as: 'course', attributes: ['title'] }
      ],
      order: [['created_at', 'DESC']],
      limit: 5
    });

    res.json({
      success: true,
      stats: {
        total_students: totalStudents,
        total_instructors: totalInstructors,
        total_courses: totalCourses,
        total_revenue: revenueData[0].total || 0
      },
      recent_enrollments: recentEnrollments
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard.' });
  }
};

/**
 * USER MANAGEMENT
 */
const getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const where = { tenant_id: req.tenant.id };
    if (role) where.role = role;

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']]
    });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

/**
 * COUPON MANAGEMENT
 */
const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.findAll({ where: { tenant_id: req.tenant.id } });
    res.json({ success: true, coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch coupons.' });
  }
};

const createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create({
      ...req.body,
      tenant_id: req.tenant.id,
      code: req.body.code.toUpperCase()
    });
    res.status(201).json({ success: true, coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create coupon.' });
  }
};

/**
 * ANNOUNCEMENTS / NOTIFICATIONS
 */
const sendAnnouncement = async (req, res) => {
  try {
    const { title, message, target_role } = req.body;
    const { Notification } = require('../models');
    
    // In a real app, you would bulk insert notifications for all users of that role in the tenant
    const users = await User.findAll({ where: { tenant_id: req.tenant.id, role: target_role || 'student' }});
    
    const notifications = users.map(u => ({
      user_id: u.id,
      title,
      message,
      type: 'announcement',
      is_read: false
    }));

    await Notification.bulkCreate(notifications);
    res.json({ success: true, message: `Announcement sent to ${users.length} users.` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send announcement.' });
  }
};

/**
 * COURSE MANAGEMENT
 */
const getCourses = async (req, res) => {
  try {
    const courses = await Course.findAll({
      where: { tenant_id: req.tenant.id },
      include: [{ model: User, as: 'instructor', attributes: ['id', 'name', 'email'] }],
      order: [['created_at', 'DESC']]
    });
    res.json({ success: true, courses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch courses.' });
  }
};

/**
 * ACTIVITY LOGS
 */
const getActivityLogs = async (req, res) => {
  try {
    const { ActivityLog, User } = require('../models');
    const logs = await ActivityLog.findAll({
      where: { tenant_id: req.tenant.id },
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'role'] }],
      order: [['created_at', 'DESC']],
      limit: 100
    });
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch activity logs.' });
  }
};

/**
 * ASSIGN INSTRUCTOR
 */
const updateCourseInstructor = async (req, res) => {
  try {
    const { courseId, instructorId } = req.body;
    const course = await Course.findOne({ where: { id: courseId, tenant_id: req.tenant.id } });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    await course.update({ instructor_id: instructorId });
    res.json({ success: true, message: 'Instructor assigned successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to assign instructor.' });
  }
};

module.exports = { 
  getAdminDashboard, 
  getUsers, 
  getCoupons, 
  createCoupon, 
  sendAnnouncement, 
  getCourses,
  getActivityLogs,
  updateCourseInstructor
};
