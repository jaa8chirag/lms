const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, authorize } = require('../middlewares/authMiddleware');

// All Org Admin routes require authentication and org_admin role
router.use(verifyToken, authorize('org_admin'));

router.get('/dashboard', adminController.getAdminDashboard);
router.get('/courses', adminController.getCourses);

// User Management
router.get('/users', adminController.getUsers);

// Coupon Management
router.get('/coupons', adminController.getCoupons);
router.post('/coupons', adminController.createCoupon);

// Announcements
router.post('/announcements', adminController.sendAnnouncement);

// Activity Logs
router.get('/activity-logs', adminController.getActivityLogs);

// Course Assignment & Scheduling
router.post('/courses/assign-instructor', adminController.updateCourseInstructor);

const scheduleController = require('../controllers/scheduleController');
router.get('/courses/all/schedules', scheduleController.getAllAcademySchedules);
router.get('/courses/:courseId/schedules', scheduleController.getCourseSchedules);
router.post('/courses/:courseId/schedules', scheduleController.createCourseSchedule);
router.delete('/schedules/:id', scheduleController.deleteSchedule);

module.exports = router;

