const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const attendanceController = require('../controllers/attendanceController');
const { verifyToken, authorize } = require('../middlewares/authMiddleware');

// All student routes require authentication
router.use(verifyToken);

// GET /api/student/dashboard — enrolled courses + progress
router.get('/dashboard', studentController.getStudentDashboard);

// GET /api/student/courses/:courseId/content — full course structure with progress
router.get('/courses/:courseId/content', studentController.getCourseContent);

// POST /api/student/lessons/:lessonId/complete — mark lesson done
router.post('/lessons/:lessonId/complete', studentController.markLessonComplete);

// Quiz routes
router.post('/quizzes/:quizId/submit', studentController.submitQuiz);

// Discussion comments
router.get('/lessons/:lessonId/comments', studentController.getLessonComments);
router.post('/lessons/:lessonId/comments', studentController.postLessonComment);

// Assignment submission
router.post('/lessons/:lessonId/assignments', studentController.submitAssignment);

// Get Quiz for a lesson
router.get('/lessons/:lessonId/quiz', studentController.getLessonQuiz);

// Notifications
router.get('/notifications', studentController.getMyNotifications);

// Attendance
router.get('/courses/:courseId/attendance', attendanceController.getMyAttendance);

// Activity Logging
router.post('/activity/log', studentController.logActivity);

module.exports = router;
