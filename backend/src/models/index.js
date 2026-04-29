const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * SaasPlans: Defines subscription tiers available to coaching institutes.
 * e.g., Starter, Pro, Enterprise
 */
const SaasPlan = sequelize.define('SaasPlan', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  slug: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT },
  price_monthly: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
  price_yearly: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
  max_students: { type: DataTypes.INTEGER, defaultValue: 100 },       // -1 for unlimited
  max_courses: { type: DataTypes.INTEGER, defaultValue: 10 },
  max_storage_gb: { type: DataTypes.DECIMAL(5, 2), defaultValue: 5 },
  features: { type: DataTypes.JSON, defaultValue: {} }, // { website_builder: true, custom_domain: false, analytics: true }
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  trial_days: { type: DataTypes.INTEGER, defaultValue: 14 },
}, { tableName: 'saas_plans' });

/**
 * Tenants: Each coaching institute that subscribes to the SaaS platform.
 * This is the core of the multi-tenant architecture.
 */
const Tenant = sequelize.define('Tenant', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  subdomain: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  custom_domain: { type: DataTypes.STRING(255), unique: true, allowNull: true },
  plan_id: { type: DataTypes.UUID, references: { model: 'saas_plans', key: 'id' } },
  status: { type: DataTypes.ENUM('trial', 'active', 'suspended', 'cancelled'), defaultValue: 'trial' },
  trial_ends_at: { type: DataTypes.DATE },
  subscription_ends_at: { type: DataTypes.DATE },
  billing_cycle: { type: DataTypes.ENUM('monthly', 'yearly'), defaultValue: 'monthly' },
  razorpay_subscription_id: { type: DataTypes.STRING },
  stripe_customer_id: { type: DataTypes.STRING },
  settings: { type: DataTypes.JSON, defaultValue: {} }, // misc settings
}, { tableName: 'tenants' });

/**
 * Users: All platform users — org admins, instructors, students.
 * Each user belongs to a tenant. The super admin belongs to no tenant (tenant_id = null).
 */
const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, allowNull: true, references: { model: 'tenants', key: 'id' } }, // null = super admin
  name: { type: DataTypes.STRING(255), allowNull: false },
  email: { type: DataTypes.STRING(255), allowNull: false },
  password_hash: { type: DataTypes.STRING(255), allowNull: true }, // null if oauth user
  role: { type: DataTypes.ENUM('super_admin', 'org_admin', 'instructor', 'student'), allowNull: false },
  avatar_url: { type: DataTypes.STRING(500) },
  bio: { type: DataTypes.TEXT },
  google_id: { type: DataTypes.STRING },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  is_email_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
  email_verify_token: { type: DataTypes.STRING },
  password_reset_token: { type: DataTypes.STRING },
  password_reset_expires: { type: DataTypes.DATE },
  last_login_at: { type: DataTypes.DATE },
  preferences: { type: DataTypes.JSON, defaultValue: {} }, // { language: 'en', notifications: true }
}, {
  tableName: 'users',
  indexes: [{ unique: true, fields: ['tenant_id', 'email'] }], // email unique per tenant
});

/**
 * WebsiteSettings: Branding configuration for each tenant's public website.
 */
const WebsiteSettings = sequelize.define('WebsiteSettings', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, unique: true, references: { model: 'tenants', key: 'id' } },
  logo_url: { type: DataTypes.STRING(500) },
  favicon_url: { type: DataTypes.STRING(500) },
  primary_color: { type: DataTypes.STRING(7), defaultValue: '#6366f1' },
  secondary_color: { type: DataTypes.STRING(7), defaultValue: '#0ea5e9' },
  accent_color: { type: DataTypes.STRING(7), defaultValue: '#f59e0b' },
  font_heading: { type: DataTypes.STRING(100), defaultValue: 'Inter' },
  font_body: { type: DataTypes.STRING(100), defaultValue: 'Inter' },
  active_template: { type: DataTypes.STRING(50), defaultValue: 'default' }, // 'default', 'academy', 'coaching'
  meta_title: { type: DataTypes.STRING(255) },
  meta_description: { type: DataTypes.TEXT },
  meta_keywords: { type: DataTypes.STRING(500) },
  google_analytics_id: { type: DataTypes.STRING(50) },
  facebook_pixel_id: { type: DataTypes.STRING(50) },
  custom_css: { type: DataTypes.TEXT },
  social_links: { type: DataTypes.JSON, defaultValue: {} }, // { facebook, twitter, instagram, youtube }
  contact_info: { type: DataTypes.JSON, defaultValue: {} }, // { email, phone, address }
}, { tableName: 'website_settings' });

/**
 * Pages: Website Builder pages (Home, About, Courses, Contact, Blog).
 * Sections are stored as a JSON array (drag-and-drop builder output).
 */
const Page = sequelize.define('Page', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, references: { model: 'tenants', key: 'id' } },
  title: { type: DataTypes.STRING(255), allowNull: false },
  slug: { type: DataTypes.STRING(100), allowNull: false },
  sections: { type: DataTypes.JSON, defaultValue: [] }, // Array of section config objects
  meta_title: { type: DataTypes.STRING(255) },
  meta_description: { type: DataTypes.TEXT },
  is_published: { type: DataTypes.BOOLEAN, defaultValue: false },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
}, {
  tableName: 'pages',
  indexes: [{ unique: true, fields: ['tenant_id', 'slug'] }],
});

/**
 * Categories: Course categories per tenant.
 */
const Category = sequelize.define('Category', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, references: { model: 'tenants', key: 'id' } },
  name: { type: DataTypes.STRING(100), allowNull: false },
  slug: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
  icon: { type: DataTypes.STRING(100) },
  color: { type: DataTypes.STRING(7) },
}, {
  tableName: 'categories',
  indexes: [{ unique: true, fields: ['tenant_id', 'slug'] }],
});

/**
 * Courses: Core LMS entity. Belongs to an instructor and a tenant.
 */
const Course = sequelize.define('Course', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
  instructor_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
  category_id: { type: DataTypes.UUID, references: { model: 'categories', key: 'id' } },
  title: { type: DataTypes.STRING(255), allowNull: false },
  slug: { type: DataTypes.STRING(255), allowNull: false },
  description: { type: DataTypes.TEXT },
  short_description: { type: DataTypes.STRING(500) },
  thumbnail_url: { type: DataTypes.STRING(500) },
  intro_video_url: { type: DataTypes.STRING(500) },
  price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  compare_price: { type: DataTypes.DECIMAL(10, 2) }, // Original/strikethrough price
  currency: { type: DataTypes.STRING(3), defaultValue: 'INR' },
  is_free: { type: DataTypes.BOOLEAN, defaultValue: false },
  level: { type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'), defaultValue: 'beginner' },
  language: { type: DataTypes.STRING(10), defaultValue: 'en' },
  status: { type: DataTypes.ENUM('draft', 'published', 'archived'), defaultValue: 'draft' },
  certificate_template: { type: DataTypes.STRING(100) },
  has_certificate: { type: DataTypes.BOOLEAN, defaultValue: false },
  drip_enabled: { type: DataTypes.BOOLEAN, defaultValue: false },
  prerequisite_course_id: { type: DataTypes.UUID, allowNull: true },
  tags: { type: DataTypes.JSON, defaultValue: [] }, // ['math', 'science']
  total_duration_minutes: { type: DataTypes.INTEGER, defaultValue: 0 },
  what_you_learn: { type: DataTypes.JSON, defaultValue: [] },
  requirements: { type: DataTypes.JSON, defaultValue: [] },
  total_students: { type: DataTypes.INTEGER, defaultValue: 0 },
  average_rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0 },
  target_lessons_count: { type: DataTypes.INTEGER, defaultValue: 0 }, // Teacher's planned lessons
  published_at: { type: DataTypes.DATE },
}, {
  tableName: 'courses',
  indexes: [{ unique: true, fields: ['tenant_id', 'slug'] }],
});

/**
 * Modules: Course sections/chapters that group lessons.
 */
const Module = sequelize.define('Module', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  course_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'courses', key: 'id' } },
  title: { type: DataTypes.STRING(255), allowNull: false },
  description: { type: DataTypes.TEXT },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  drip_days: { type: DataTypes.INTEGER, defaultValue: 0 }, // Days after enrollment to unlock
}, { tableName: 'modules' });

/**
 * Lessons: Individual content items within a module (video, PDF, quiz, text).
 */
const Lesson = sequelize.define('Lesson', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  module_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'modules', key: 'id' } },
  title: { type: DataTypes.STRING(255), allowNull: false },
  content_type: { type: DataTypes.ENUM('video', 'pdf', 'quiz', 'text', 'assignment'), allowNull: false },
  content_url: { type: DataTypes.STRING(500) }, // S3 URL for video/PDF
  content_text: { type: DataTypes.TEXT('long') },   // For text/HTML lessons (MySQL LONGTEXT)
  duration_minutes: { type: DataTypes.INTEGER, defaultValue: 0 },
  duration_days: { type: DataTypes.INTEGER, defaultValue: 1 }, // Expected days to complete this topic
  is_preview: { type: DataTypes.BOOLEAN, defaultValue: false }, // Free preview for non-enrolled
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  attachments: { type: DataTypes.JSON, defaultValue: [] }, // [{ name, url, size }]
  video_provider: { type: DataTypes.ENUM('s3', 'youtube', 'vimeo'), defaultValue: 's3' },
}, { tableName: 'lessons' });

/**
 * Quizzes: Linked to a lesson of type 'quiz'.
 */
const Quiz = sequelize.define('Quiz', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  lesson_id: { type: DataTypes.UUID, unique: true, references: { model: 'lessons', key: 'id' } },
  title: { type: DataTypes.STRING(255) },
  passing_score: { type: DataTypes.INTEGER, defaultValue: 70 }, // Percentage
  time_limit_minutes: { type: DataTypes.INTEGER, defaultValue: 0 }, // 0 = no limit
  max_attempts: { type: DataTypes.INTEGER, defaultValue: 0 }, // 0 = unlimited
  shuffle_questions: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: 'quizzes' });

/**
 * QuizQuestions: MCQ or Subjective questions.
 */
const QuizQuestion = sequelize.define('QuizQuestion', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  quiz_id: { type: DataTypes.UUID, references: { model: 'quizzes', key: 'id' } },
  question_text: { type: DataTypes.TEXT, allowNull: false },
  question_type: { type: DataTypes.ENUM('mcq', 'multi_select', 'true_false', 'subjective'), defaultValue: 'mcq' },
  options: { type: DataTypes.JSON, defaultValue: [] }, // [{ id, text, is_correct }]
  explanation: { type: DataTypes.TEXT }, // Shown after answering
  marks: { type: DataTypes.INTEGER, defaultValue: 1 },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { tableName: 'quiz_questions' });

/**
 * Enrollments: Tracks which student enrolled in which course.
 */
const Enrollment = sequelize.define('Enrollment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, references: { model: 'tenants', key: 'id' } },
  course_id: { type: DataTypes.UUID, references: { model: 'courses', key: 'id' } },
  student_id: { type: DataTypes.UUID, references: { model: 'users', key: 'id' } },
  payment_id: { type: DataTypes.UUID, allowNull: true }, // links to Payment table
  enrollment_type: { type: DataTypes.ENUM('paid', 'free', 'coupon', 'manual'), defaultValue: 'free' },
  progress_percentage: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  completed_at: { type: DataTypes.DATE, allowNull: true },
  certificate_url: { type: DataTypes.STRING(500) },
  certificate_issued_at: { type: DataTypes.DATE },
}, {
  tableName: 'enrollments',
  indexes: [{ unique: true, fields: ['course_id', 'student_id'] }],
});

/**
 * LessonProgress: Tracks per-lesson completion for each student.
 */
const LessonProgress = sequelize.define('LessonProgress', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  enrollment_id: { type: DataTypes.UUID, references: { model: 'enrollments', key: 'id' } },
  lesson_id: { type: DataTypes.UUID, references: { model: 'lessons', key: 'id' } },
  is_completed: { type: DataTypes.BOOLEAN, defaultValue: false },
  watch_time_seconds: { type: DataTypes.INTEGER, defaultValue: 0 },
  completed_at: { type: DataTypes.DATE },
}, {
  tableName: 'lesson_progress',
  indexes: [{ unique: true, fields: ['enrollment_id', 'lesson_id'] }],
});

/**
 * QuizAttempts: Records each quiz submission by a student.
 */
const QuizAttempt = sequelize.define('QuizAttempt', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  quiz_id: { type: DataTypes.UUID, references: { model: 'quizzes', key: 'id' } },
  student_id: { type: DataTypes.UUID, references: { model: 'users', key: 'id' } },
  answers: { type: DataTypes.JSON, defaultValue: {} }, // { questionId: selectedOptionId }
  score: { type: DataTypes.DECIMAL(5, 2) },
  total_marks: { type: DataTypes.INTEGER },
  is_passed: { type: DataTypes.BOOLEAN, defaultValue: false },
  time_taken_seconds: { type: DataTypes.INTEGER },
  submitted_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'quiz_attempts' });

/**
 * Payments: Records all payment transactions for course purchases.
 */
const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, references: { model: 'tenants', key: 'id' } },
  student_id: { type: DataTypes.UUID, references: { model: 'users', key: 'id' } },
  course_id: { type: DataTypes.UUID, references: { model: 'courses', key: 'id' } },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  currency: { type: DataTypes.STRING(3), defaultValue: 'INR' },
  gateway: { type: DataTypes.ENUM('razorpay', 'stripe', 'manual'), allowNull: false },
  gateway_payment_id: { type: DataTypes.STRING },
  gateway_order_id: { type: DataTypes.STRING },
  status: { type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'), defaultValue: 'pending' },
  coupon_id: { type: DataTypes.UUID, allowNull: true },
  discount_amount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  invoice_url: { type: DataTypes.STRING(500) },
  metadata: { type: DataTypes.JSON, defaultValue: {} },
}, { tableName: 'payments' });

/**
 * Coupons: Discount codes for course purchases.
 */
const Coupon = sequelize.define('Coupon', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, references: { model: 'tenants', key: 'id' } },
  code: { type: DataTypes.STRING(50), allowNull: false },
  discount_type: { type: DataTypes.ENUM('percentage', 'fixed'), defaultValue: 'percentage' },
  discount_value: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  max_uses: { type: DataTypes.INTEGER, defaultValue: 0 },     // 0 = unlimited
  used_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  min_purchase: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  applicable_courses: { type: DataTypes.JSON, defaultValue: [] }, // [] = all courses
  expires_at: { type: DataTypes.DATE },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
}, {
  tableName: 'coupons',
  indexes: [{ unique: true, fields: ['tenant_id', 'code'] }],
});

/**
 * Comments: Discussion threads per lesson.
 */
const Comment = sequelize.define('Comment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  lesson_id: { type: DataTypes.UUID, references: { model: 'lessons', key: 'id' } },
  user_id: { type: DataTypes.UUID, references: { model: 'users', key: 'id' } },
  parent_id: { type: DataTypes.UUID, allowNull: true }, // For threaded replies
  body: { type: DataTypes.TEXT, allowNull: false },
  is_pinned: { type: DataTypes.BOOLEAN, defaultValue: false },
  is_approved: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'comments' });

/**
 * CourseReviews: Ratings and reviews by students.
 */
const CourseReview = sequelize.define('CourseReview', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  course_id: { type: DataTypes.UUID, references: { model: 'courses', key: 'id' } },
  student_id: { type: DataTypes.UUID, references: { model: 'users', key: 'id' } },
  rating: { type: DataTypes.INTEGER, allowNull: false }, // 1–5
  review: { type: DataTypes.TEXT },
  is_approved: { type: DataTypes.BOOLEAN, defaultValue: true },
}, {
  tableName: 'course_reviews',
  indexes: [{ unique: true, fields: ['course_id', 'student_id'] }],
});

/**
 * Notifications: In-app notifications for users.
 */
const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.UUID, references: { model: 'users', key: 'id' } },
  title: { type: DataTypes.STRING(255) },
  message: { type: DataTypes.TEXT },
  type: { type: DataTypes.ENUM('info', 'success', 'warning', 'error'), defaultValue: 'info' },
  link: { type: DataTypes.STRING(500) },
  is_read: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: 'notifications' });

// ===== Define Associations =====

SaasPlan.hasMany(Tenant, { foreignKey: 'plan_id' });
Tenant.belongsTo(SaasPlan, { foreignKey: 'plan_id', as: 'plan' });

Tenant.hasMany(User, { foreignKey: 'tenant_id', as: 'users' });
User.belongsTo(Tenant, { foreignKey: 'tenant_id' });

Tenant.hasOne(WebsiteSettings, { foreignKey: 'tenant_id', as: 'website' });
WebsiteSettings.belongsTo(Tenant, { foreignKey: 'tenant_id' });

Tenant.hasMany(Page, { foreignKey: 'tenant_id', as: 'pages' });
Page.belongsTo(Tenant, { foreignKey: 'tenant_id' });

Tenant.hasMany(Category, { foreignKey: 'tenant_id', as: 'categories' });
Category.belongsTo(Tenant, { foreignKey: 'tenant_id' });

Tenant.hasMany(Course, { foreignKey: 'tenant_id' });
Course.belongsTo(Tenant, { foreignKey: 'tenant_id' });
Course.belongsTo(User, { foreignKey: 'instructor_id', as: 'instructor' });
Course.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Course.hasMany(Module, { foreignKey: 'course_id', as: 'modules', onDelete: 'CASCADE' });
Module.belongsTo(Course, { foreignKey: 'course_id' });

Module.hasMany(Lesson, { foreignKey: 'module_id', as: 'lessons', onDelete: 'CASCADE' });
Lesson.belongsTo(Module, { foreignKey: 'module_id' });

Lesson.hasOne(Quiz, { foreignKey: 'lesson_id', as: 'quiz', onDelete: 'CASCADE' });
Quiz.belongsTo(Lesson, { foreignKey: 'lesson_id' });

Quiz.hasMany(QuizQuestion, { foreignKey: 'quiz_id', as: 'questions', onDelete: 'CASCADE' });
QuizQuestion.belongsTo(Quiz, { foreignKey: 'quiz_id' });

Enrollment.belongsTo(User, { foreignKey: 'student_id', as: 'student' });
Enrollment.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Course.hasMany(Enrollment, { foreignKey: 'course_id', as: 'enrollments', onDelete: 'CASCADE' });

Enrollment.hasMany(LessonProgress, { foreignKey: 'enrollment_id', as: 'progress' });
LessonProgress.belongsTo(Enrollment, { foreignKey: 'enrollment_id' });
LessonProgress.belongsTo(Lesson, { foreignKey: 'lesson_id' });

Comment.belongsTo(User, { foreignKey: 'user_id', as: 'author' });
Comment.belongsTo(Lesson, { foreignKey: 'lesson_id' });

CourseReview.belongsTo(User, { foreignKey: 'student_id', as: 'student' });
CourseReview.belongsTo(Course, { foreignKey: 'course_id' });
Course.hasMany(CourseReview, { foreignKey: 'course_id', as: 'reviews' });

Payment.belongsTo(User, { foreignKey: 'student_id', as: 'student' });
Payment.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

/**
 * Attendance: Track student presence for a specific date/class.
 */
const Attendance = sequelize.define('Attendance', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, allowNull: false },
  course_id: { type: DataTypes.UUID, allowNull: false },
  student_id: { type: DataTypes.UUID, allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
  status: { type: DataTypes.ENUM('present', 'absent', 'late', 'excused'), defaultValue: 'present' },
  remarks: { type: DataTypes.STRING },
}, {
  underscored: true,
  indexes: [{ unique: true, fields: ['course_id', 'student_id', 'date'] }]
});

/**
 * LiveClass: Schedule and manage live sessions.
 */
const LiveClass = sequelize.define('LiveClass', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, allowNull: false },
  course_id: { type: DataTypes.UUID, allowNull: false },
  instructor_id: { type: DataTypes.UUID, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  start_time: { type: DataTypes.DATE, allowNull: false },
  duration_minutes: { type: DataTypes.INTEGER, defaultValue: 60 },
  meeting_url: { type: DataTypes.STRING(500) },
  meeting_id: { type: DataTypes.STRING },
  meeting_password: { type: DataTypes.STRING },
  provider: { type: DataTypes.ENUM('zoom', 'google_meet', 'jitsi', 'other'), defaultValue: 'other' },
  status: { type: DataTypes.ENUM('scheduled', 'live', 'completed', 'cancelled'), defaultValue: 'scheduled' },
}, {
  underscored: true
});

// New Associations
Attendance.belongsTo(Tenant, { foreignKey: 'tenant_id' });
Attendance.belongsTo(Course, { foreignKey: 'course_id' });
Attendance.belongsTo(User, { foreignKey: 'student_id', as: 'student' });
Course.hasMany(Attendance, { foreignKey: 'course_id', as: 'attendance_records', onDelete: 'CASCADE' });

LiveClass.belongsTo(Tenant, { foreignKey: 'tenant_id' });
LiveClass.belongsTo(Course, { foreignKey: 'course_id' });
LiveClass.belongsTo(User, { foreignKey: 'instructor_id', as: 'instructor' });
Course.hasMany(LiveClass, { foreignKey: 'course_id', as: 'live_classes', onDelete: 'CASCADE' });

/**
 * SupportTickets: For Super Admin to manage tenant issues.
 */
const SupportTicket = sequelize.define('SupportTicket', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, allowNull: true }, // Null if it's a general user query
  user_id: { type: DataTypes.UUID, allowNull: false },
  subject: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.ENUM('open', 'in_progress', 'resolved', 'closed'), defaultValue: 'open' },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), defaultValue: 'medium' },
}, { underscored: true });

/**
 * AssignmentSubmissions: For students to upload homework.
 */
const AssignmentSubmission = sequelize.define('AssignmentSubmission', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  lesson_id: { type: DataTypes.UUID, allowNull: false }, // The assignment lesson
  student_id: { type: DataTypes.UUID, allowNull: false },
  file_url: { type: DataTypes.STRING(500) },
  student_notes: { type: DataTypes.TEXT },
  grade: { type: DataTypes.INTEGER },
  instructor_feedback: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM('submitted', 'graded', 'returned'), defaultValue: 'submitted' },
}, { underscored: true });

// Associations
SupportTicket.belongsTo(Tenant, { foreignKey: 'tenant_id' });
SupportTicket.belongsTo(User, { foreignKey: 'user_id' });

AssignmentSubmission.belongsTo(Lesson, { foreignKey: 'lesson_id' });
AssignmentSubmission.belongsTo(User, { foreignKey: 'student_id', as: 'student' });


const ActivityLog = sequelize.define('ActivityLog', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, allowNull: false },
  user_id: { type: DataTypes.UUID },
  action: { type: DataTypes.STRING, allowNull: false }, // e.g., 'LOGIN', 'TAB_SWITCH', 'COURSE_UPDATE'
  details: { type: DataTypes.JSON }, // Metadata about the action
  ip_address: { type: DataTypes.STRING },
  user_agent: { type: DataTypes.TEXT },
}, { 
  underscored: true,
  tableName: 'activity_logs' 
});

// Associations
ActivityLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
ActivityLog.belongsTo(Tenant, { foreignKey: 'tenant_id' });
User.hasMany(ActivityLog, { foreignKey: 'user_id' });

/**
 * CourseSchedule: Manage which teacher teaches a course at what time/day.
 */
const CourseSchedule = sequelize.define('CourseSchedule', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  tenant_id: { type: DataTypes.UUID, allowNull: false },
  course_id: { type: DataTypes.UUID, allowNull: false },
  instructor_id: { type: DataTypes.UUID, allowNull: false },
  day_of_week: { type: DataTypes.ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'), allowNull: false },
  start_time: { type: DataTypes.TIME, allowNull: false }, // e.g. '10:00:00'
  end_time: { type: DataTypes.TIME, allowNull: false },   // e.g. '11:30:00'
  room_name: { type: DataTypes.STRING }, // Room number or Virtual link
}, { underscored: true, tableName: 'course_schedules' });

// Define associations for CourseSchedule
CourseSchedule.belongsTo(Tenant, { foreignKey: 'tenant_id' });
CourseSchedule.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
CourseSchedule.belongsTo(User, { foreignKey: 'instructor_id', as: 'instructor' });
Course.hasMany(CourseSchedule, { foreignKey: 'course_id', as: 'schedules', onDelete: 'CASCADE' });

module.exports = {
  sequelize,
  SaasPlan,
  Tenant,
  User,
  WebsiteSettings,
  Page,
  Category,
  Course,
  Module,
  Lesson,
  Quiz,
  QuizQuestion,
  Enrollment,
  LessonProgress,
  QuizAttempt,
  Payment,
  Coupon,
  Comment,
  CourseReview,
  Notification,
  Attendance,
  LiveClass,
  SupportTicket,
  AssignmentSubmission,
  ActivityLog,
  CourseSchedule,
};
