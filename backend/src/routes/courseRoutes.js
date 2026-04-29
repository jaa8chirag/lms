const express = require('express');
const router = express.Router();
const multer = require('multer');
const courseController = require('../controllers/courseController');
const { verifyToken, authorize } = require('../middlewares/authMiddleware');

// Use memory storage so files can be uploaded to S3
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 * 1024 } }); // 2GB limit

// ============ PUBLIC ROUTES ============
// No auth required — accessible from the tenant's public website

// GET /api/public/courses
router.get('/public/courses', courseController.getPublicCourses);

// GET /api/public/courses/:slug
router.get('/public/courses/:slug', courseController.getPublicCourseBySlug);

// POST /api/public/validate-coupon
router.post('/public/validate-coupon', courseController.validateCoupon);

// GET /api/public/categories
router.get('/public/categories', courseController.getPublicCategories);

// ============ INSTRUCTOR ROUTES ============
// Requires 'instructor' or 'org_admin' role

// POST /api/instructor/courses
router.post(
  '/instructor/courses',
  verifyToken, authorize('instructor', 'org_admin'),
  upload.single('thumbnail'),
  courseController.createCourse
);

// PUT /api/instructor/courses/:id
router.put(
  '/instructor/courses/:id',
  verifyToken, authorize('instructor', 'org_admin'),
  upload.single('thumbnail'),
  courseController.updateCourse
);

// PUT /api/instructor/courses/:id/publish
router.put('/instructor/courses/:id/publish', verifyToken, authorize('instructor', 'org_admin'), courseController.togglePublish);

// POST /api/instructor/courses/:courseId/modules
router.post('/instructor/courses/:courseId/modules', verifyToken, authorize('instructor', 'org_admin'), courseController.createModule);

// POST /api/instructor/modules/:moduleId/lessons (supports video/pdf upload)
router.post(
  '/instructor/modules/:moduleId/lessons',
  verifyToken, authorize('instructor', 'org_admin'),
  upload.single('content_file'),
  courseController.createLesson
);

// GET /api/instructor/courses/:id/analytics
router.get('/instructor/courses/:id/analytics', verifyToken, authorize('instructor', 'org_admin'), courseController.getCourseAnalytics);

module.exports = router;
