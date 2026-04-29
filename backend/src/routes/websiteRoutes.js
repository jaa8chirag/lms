const express = require('express');
const router = express.Router();
const multer = require('multer');
const websiteController = require('../controllers/websiteController');
const { verifyToken, authorize, optionalAuth } = require('../middlewares/authMiddleware');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB for images

// ===== PUBLIC WEBSITE ROUTES =====
router.get('/public/website', websiteController.getPublicWebsiteData);
router.get('/public/courses', websiteController.getPublicCourses);
router.get('/public/courses/:slug', optionalAuth, websiteController.getCourseBySlug);
router.get('/public/pages/:slug', websiteController.getPageBySlug);
router.get('/sitemap.xml', websiteController.generateSitemap);

// ===== ADMIN WEBSITE BUILDER ROUTES =====
router.get('/admin/website/settings', verifyToken, authorize('org_admin'), websiteController.getWebsiteSettings);
router.put(
  '/admin/website/settings',
  verifyToken, authorize('org_admin'),
  upload.fields([{ name: 'logo', maxCount: 1 }, { name: 'favicon', maxCount: 1 }]),
  websiteController.updateWebsiteSettings
);

router.get('/admin/website/pages', verifyToken, authorize('org_admin'), websiteController.getAdminPages);
router.post('/admin/website/pages', verifyToken, authorize('org_admin'), websiteController.createPage);
router.put('/admin/website/pages/:id', verifyToken, authorize('org_admin'), websiteController.savePage);

module.exports = router;
