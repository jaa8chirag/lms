const express = require('express');
const router = express.Router();
const instructorController = require('../controllers/instructorController');
const attendanceController = require('../controllers/attendanceController');
const liveClassController = require('../controllers/liveClassController');

const { verifyToken, authorize } = require('../middlewares/authMiddleware');

// All instructor routes require authentication and instructor/org_admin/super_admin role
router.use(verifyToken, authorize('instructor', 'org_admin', 'super_admin'));

const multer = require('multer');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Course Management
router.get('/courses', instructorController.getInstructorCourses);
router.post('/courses', upload.single('thumbnail'), instructorController.createCourse);
router.delete('/courses/:id', instructorController.deleteCourse);
router.get('/courses/:courseId/curriculum', instructorController.getCourseCurriculum);
router.get('/courses/:courseId/progress', instructorController.getStudentProgress);

// Curriculum Content
router.post('/courses/:courseId/modules', instructorController.createModule);
router.post('/modules/:moduleId/lessons', instructorController.createLesson);

// Attendance Routes
router.get('/courses/:courseId/students', attendanceController.getCourseStudents);
router.post('/attendance/mark', attendanceController.markAttendance);
router.get('/attendance/report/:courseId', attendanceController.getAttendanceReport);

// Quiz Routes
router.post('/quizzes', instructorController.createQuiz);

// Live Class Routes
router.post('/live-classes', liveClassController.createLiveClass);
router.get('/live-classes', liveClassController.getInstructorLiveClasses);
router.patch('/live-classes/:id/status', liveClassController.updateLiveClassStatus);

module.exports = router;

