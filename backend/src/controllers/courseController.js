const { Op, fn, col, literal } = require('sequelize');
const { Course, Module, Lesson, Category, Enrollment, User, Payment, Coupon, CourseReview, Quiz } = require('../models');
const { uploadToS3 } = require('../services/storageService');
const slugify = require('slug');

/**
 * GET /api/public/courses
 * Publicly accessible — returns published courses for a tenant's website.
 */
const getPublicCourses = async (req, res) => {
  try {
    const { category, tag, search, sort = 'newest', page = 1, limit = 12 } = req.query;
    const where = { tenant_id: req.tenant.id, status: 'published' };

    if (search) where.title = { [Op.like]: `%${search}%` };
    if (tag) where.tags = { [Op.like]: `%${tag}%` };

    const categoryWhere = {};
    if (category) categoryWhere.slug = category;

    const order = sort === 'popular' ? [['total_students', 'DESC']] :
                  sort === 'price_low' ? [['price', 'ASC']] :
                  sort === 'price_high' ? [['price', 'DESC']] :
                  [['published_at', 'DESC']];

    const { rows: courses, count } = await Course.findAndCountAll({
      where,
      include: [
        { model: User, as: 'instructor', attributes: ['id', 'name', 'avatar_url'] },
        { model: Category, as: 'category', where: Object.keys(categoryWhere).length ? categoryWhere : undefined },
      ],
      attributes: { exclude: ['what_you_learn', 'requirements', 'tags'] },
      order,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });

    res.json({ success: true, courses, total: count, page: parseInt(page), pages: Math.ceil(count / limit) });
  } catch (error) {
    console.error('Get public courses error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch courses.' });
  }
};

/**
 * GET /api/public/courses/:slug
 * Public course detail page — includes modules, lessons preview, reviews.
 */
const getPublicCourseBySlug = async (req, res) => {
  try {
    const course = await Course.findOne({
      where: { slug: req.params.slug, tenant_id: req.tenant.id, status: 'published' },
      include: [
        { model: User, as: 'instructor', attributes: ['id', 'name', 'avatar_url', 'bio'] },
        { model: Category, as: 'category' },
        {
          model: Module, as: 'modules',
          include: [{
            model: Lesson, as: 'lessons',
            attributes: ['id', 'title', 'content_type', 'duration_minutes', 'is_preview', 'sort_order'],
          }],
          order: [['sort_order', 'ASC'], [{ model: Lesson, as: 'lessons' }, 'sort_order', 'ASC']],
        },
        {
          model: CourseReview, as: 'reviews',
          include: [{ model: User, as: 'student', attributes: ['name', 'avatar_url'] }],
          limit: 10,
          order: [['created_at', 'DESC']],
        },
      ],
    });

    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    res.json({ success: true, course });
  } catch (error) {
    console.error('Get course by slug error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch course details.' });
  }
};

/**
 * POST /api/instructor/courses
 * Create a new course (instructor or org_admin only).
 */
const createCourse = async (req, res) => {
  try {
    const {
      title, description, short_description, price, compare_price,
      is_free, level, language, category_id, has_certificate,
      drip_enabled, what_you_learn, requirements, tags,
    } = req.body;

    let thumbnail_url = null;
    if (req.file) {
      thumbnail_url = await uploadToS3(req.file, `tenants/${req.tenant.id}/thumbnails`);
    }

    const slug = slugify(title, { lower: true }) + '-' + Date.now();

    // Use local upload if req.file exists
    if (req.file && !thumbnail_url) {
      thumbnail_url = `/uploads/${req.file.filename}`;
    }

    const course = await Course.create({
      tenant_id: req.tenant.id,
      instructor_id: req.user.id,
      category_id: category_id === '' ? null : category_id,
      title,
      slug,
      description,
      short_description,
      thumbnail_url,
      price: is_free ? 0 : (price || 0),
      compare_price,
      is_free: is_free || false,
      level,
      language: language || 'en',
      has_certificate: has_certificate || false,
      drip_enabled: drip_enabled || false,
      what_you_learn: what_you_learn ? (typeof what_you_learn === 'string' ? JSON.parse(what_you_learn) : what_you_learn) : [],
      requirements: requirements ? (typeof requirements === 'string' ? JSON.parse(requirements) : requirements) : [],
      tags: tags ? (typeof tags === 'string' ? JSON.parse(tags) : tags) : [],
    });

    res.status(201).json({ success: true, message: 'Course created successfully.', course });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ success: false, message: 'Failed to create course.' });
  }
};

/**
 * DELETE /api/instructor/courses/:id
 */
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findOne({
      where: { id: req.params.id, tenant_id: req.tenant.id }
    });

    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    await course.destroy();
    res.json({ success: true, message: 'Course deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete course.' });
  }
};

/**
 * PUT /api/instructor/courses/:id
 * Update course details.
 */
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findOne({
      where: {
        id: req.params.id,
        tenant_id: req.tenant.id,
        ...(req.user.role === 'instructor' ? { instructor_id: req.user.id } : {}),
      },
    });

    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    const updateData = { ...req.body };
    if (req.file) {
      updateData.thumbnail_url = await uploadToS3(req.file, `tenants/${req.tenant.id}/thumbnails`);
    }

    // Parse JSON fields if sent as strings
    ['what_you_learn', 'requirements', 'tags'].forEach(field => {
      if (typeof updateData[field] === 'string') {
        updateData[field] = JSON.parse(updateData[field]);
      }
    });

    await course.update(updateData);
    res.json({ success: true, message: 'Course updated.', course });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ success: false, message: 'Failed to update course.' });
  }
};

/**
 * PUT /api/instructor/courses/:id/publish
 * Toggles course publish status.
 */
const togglePublish = async (req, res) => {
  try {
    const course = await Course.findOne({ where: { id: req.params.id, tenant_id: req.tenant.id } });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    const newStatus = course.status === 'published' ? 'draft' : 'published';
    await course.update({ status: newStatus, published_at: newStatus === 'published' ? new Date() : null });

    res.json({ success: true, message: `Course ${newStatus}.`, status: newStatus });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update status.' });
  }
};

/**
 * POST /api/instructor/courses/:courseId/modules
 * Add a module to a course.
 */
const createModule = async (req, res) => {
  try {
    const { title, description, drip_days } = req.body;
    const course = await Course.findOne({ where: { id: req.params.courseId, tenant_id: req.tenant.id } });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    const moduleCount = await Module.count({ where: { course_id: course.id } });

    const module = await Module.create({
      course_id: course.id,
      title,
      description,
      drip_days: drip_days || 0,
      sort_order: moduleCount + 1,
    });

    res.status(201).json({ success: true, module });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create module.' });
  }
};

/**
 * POST /api/instructor/modules/:moduleId/lessons
 * Add a lesson (video, PDF, quiz, text) to a module.
 */
const createLesson = async (req, res) => {
  try {
    const { title, content_type, content_text, duration_minutes, is_preview, video_provider } = req.body;
    const module = await Module.findByPk(req.params.moduleId, { include: [{ model: Course, attributes: ['tenant_id'] }] });

    if (!module || module.Course.tenant_id !== req.tenant.id) {
      return res.status(404).json({ success: false, message: 'Module not found.' });
    }

    let content_url = null;
    if (req.file) {
      const prefix = content_type === 'video' ? 'videos' : 'documents';
      content_url = await uploadToS3(req.file, `tenants/${req.tenant.id}/${prefix}`);
    } else if (req.body.content_url) {
      content_url = req.body.content_url; // External YouTube/Vimeo URL
    }

    const lessonCount = await Lesson.count({ where: { module_id: module.id } });

    const lesson = await Lesson.create({
      module_id: module.id,
      title,
      content_type,
      content_url,
      content_text,
      duration_minutes: parseInt(duration_minutes) || 0,
      is_preview: is_preview === 'true' || is_preview === true,
      video_provider: video_provider || 's3',
      sort_order: lessonCount + 1,
    });

    // Update course total duration
    await module.Course.increment('total_duration_minutes', { by: lesson.duration_minutes });

    res.status(201).json({ success: true, lesson });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ success: false, message: 'Failed to create lesson.' });
  }
};

/**
 * GET /api/instructor/courses/:id/analytics
 * Course-level analytics for the instructor.
 */
const getCourseAnalytics = async (req, res) => {
  try {
    const course = await Course.findOne({ where: { id: req.params.id, tenant_id: req.tenant.id } });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    const totalStudents = await Enrollment.count({ where: { course_id: course.id } });
    const completedStudents = await Enrollment.count({ where: { course_id: course.id, completed_at: { [Op.ne]: null } } });
    const totalRevenue = await Payment.sum('amount', { where: { course_id: course.id, status: 'completed' } });

    res.json({
      success: true,
      analytics: {
        total_students: totalStudents,
        completed_students: completedStudents,
        completion_rate: totalStudents > 0 ? ((completedStudents / totalStudents) * 100).toFixed(1) : 0,
        total_revenue: totalRevenue || 0,
        average_rating: course.average_rating,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
};

/**
 * POST /api/public/validate-coupon
 * Validate a coupon code for a course purchase.
 */
const validateCoupon = async (req, res) => {
  try {
    const { code, course_id, amount } = req.body;
    const coupon = await Coupon.findOne({
      where: { tenant_id: req.tenant.id, code: code.toUpperCase(), is_active: true },
    });

    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code.' });
    if (coupon.expires_at && coupon.expires_at < new Date()) return res.status(400).json({ success: false, message: 'Coupon has expired.' });
    if (coupon.max_uses > 0 && coupon.used_count >= coupon.max_uses) return res.status(400).json({ success: false, message: 'Coupon usage limit reached.' });
    if (amount < coupon.min_purchase) return res.status(400).json({ success: false, message: `Minimum purchase of ₹${coupon.min_purchase} required.` });

    const discount = coupon.discount_type === 'percentage'
      ? (amount * coupon.discount_value) / 100
      : coupon.discount_value;

    res.json({
      success: true,
      coupon: { id: coupon.id, code: coupon.code, discount_type: coupon.discount_type, discount_value: coupon.discount_value },
      discount_amount: Math.min(discount, amount),
      final_amount: Math.max(0, amount - discount),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to validate coupon.' });
  }
};

/**
 * GET /api/public/categories
 * Returns all categories for the tenant.
 */
const getPublicCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { tenant_id: req.tenant.id },
      order: [['name', 'ASC']],
    });
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

module.exports = {
  getPublicCourses,
  getPublicCourseBySlug,
  createCourse,
  updateCourse,
  deleteCourse,
  togglePublish,
  createModule,
  createLesson,
  getCourseAnalytics,
  validateCoupon,
  getPublicCategories,
};
