/**
 * Seed Script — Creates all test users + sample data
 * Run:  node seed.js
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, SaasPlan, Tenant, User, WebsiteSettings, Page, Category, Course, Module, Lesson } = require('./src/models');

const hash = (pw) => bcrypt.hash(pw, 10);

async function seed() {
  console.log('\n🌱 SaaS LMS — Seed Script');
  console.log('==========================\n');

  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('✅ Database connected.\n');

    // ============================================================
    // 1. SAAS PLANS
    // ============================================================
    const [starterPlan] = await SaasPlan.findOrCreate({
      where: { slug: 'starter' },
      defaults: {
        name: 'Starter', slug: 'starter',
        description: 'Perfect for small coaching institutes',
        price_monthly: 999, price_yearly: 9999,
        max_students: 100, max_courses: 10, max_storage_gb: 5,
        features: { website_builder: true, custom_domain: false, analytics: false },
        trial_days: 14, is_active: true,
      },
    });

    const [proPlan] = await SaasPlan.findOrCreate({
      where: { slug: 'pro' },
      defaults: {
        name: 'Pro', slug: 'pro',
        description: 'For growing institutes',
        price_monthly: 2499, price_yearly: 24999,
        max_students: 1000, max_courses: 50, max_storage_gb: 50,
        features: { website_builder: true, custom_domain: true, analytics: true },
        trial_days: 14, is_active: true,
      },
    });

    console.log('✅ Plans created: Starter, Pro');

    // ============================================================
    // 2. SUPER ADMIN (Platform owner — no tenant)
    // ============================================================
    await User.findOrCreate({
      where: { email: 'superadmin@lms.com' },
      defaults: {
        name: 'Super Admin',
        email: 'superadmin@lms.com',
        password_hash: await hash('Admin@123'),
        role: 'super_admin',
        tenant_id: null,
        is_active: true,
        is_email_verified: true,
      },
    });
    console.log('✅ Super Admin    →  superadmin@lms.com  /  Admin@123');

    // ============================================================
    // 3. TENANT (Coaching Institute)
    // ============================================================
    const [tenant] = await Tenant.findOrCreate({
      where: { subdomain: 'chirag' },
      defaults: {
        name: 'Chirag Academy',
        subdomain: 'chirag',
        plan_id: proPlan.id,
        status: 'active',
        trial_ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
    console.log(`✅ Tenant created → Chirag Academy (subdomain: chirag)`);

    // ============================================================
    // 4. ORG ADMIN (Coaching institute owner)
    // ============================================================
    await User.findOrCreate({
      where: { email: 'admin@chirag.com', tenant_id: tenant.id },
      defaults: {
        name: 'Chirag Kumar',
        email: 'admin@chirag.com',
        password_hash: await hash('Admin@123'),
        role: 'org_admin',
        tenant_id: tenant.id,
        is_active: true,
        is_email_verified: true,
      },
    });
    console.log('✅ Org Admin      →  admin@chirag.com  /  Admin@123');

    // ============================================================
    // 5. INSTRUCTOR
    // ============================================================
    const [instructor] = await User.findOrCreate({
      where: { email: 'teacher@chirag.com', tenant_id: tenant.id },
      defaults: {
        name: 'Rahul Sir',
        email: 'teacher@chirag.com',
        password_hash: await hash('Teacher@123'),
        role: 'instructor',
        tenant_id: tenant.id,
        bio: 'Expert in Mathematics and Science with 10 years of teaching experience.',
        is_active: true,
        is_email_verified: true,
      },
    });
    console.log('✅ Instructor     →  teacher@chirag.com  /  Teacher@123');

    // ============================================================
    // 6. STUDENT
    // ============================================================
    const [student] = await User.findOrCreate({
      where: { email: 'student@chirag.com', tenant_id: tenant.id },
      defaults: {
        name: 'Priya Student',
        email: 'student@chirag.com',
        password_hash: await hash('Student@123'),
        role: 'student',
        tenant_id: tenant.id,
        is_active: true,
        is_email_verified: true,
      },
    });
    console.log('✅ Student        →  student@chirag.com  /  Student@123');

    // ============================================================
    // 7. WEBSITE SETTINGS (Branding)
    // ============================================================
    await WebsiteSettings.findOrCreate({
      where: { tenant_id: tenant.id },
      defaults: {
        tenant_id: tenant.id,
        primary_color: '#6366f1',
        secondary_color: '#0ea5e9',
        accent_color: '#f59e0b',
        meta_title: 'Chirag Academy — Learn & Grow',
        meta_description: 'Top coaching institute for competitive exams, coding, and more.',
        social_links: { youtube: 'https://youtube.com', instagram: 'https://instagram.com' },
        contact_info: { email: 'admin@chirag.com', phone: '+91 98765 43210', address: 'Ahmedabad, Gujarat' },
      },
    });

    // ============================================================
    // 8. HOME PAGE (Website Builder)
    // ============================================================
    await Page.findOrCreate({
      where: { tenant_id: tenant.id, slug: 'home' },
      defaults: {
        tenant_id: tenant.id,
        title: 'Home',
        slug: 'home',
        is_published: true,
        sections: [
          {
            type: 'HeroSection', is_visible: true,
            props: {
              headline: 'Welcome to Chirag Academy',
              subtext: 'Join thousands of students learning from India\'s best teachers. Start your journey today.',
              buttonText: 'Explore Courses',
              buttonLink: '/courses',
            },
          },
          { type: 'StatsSection', is_visible: true, props: { stats: [
            { value: '500+', label: 'Students Enrolled', icon: '👨‍🎓' },
            { value: '12+', label: 'Expert Courses', icon: '📚' },
            { value: '4.9★', label: 'Average Rating', icon: '⭐' },
            { value: '94%', label: 'Completion Rate', icon: '🏆' },
          ]}},
          { type: 'FeaturedCourses', is_visible: true, props: { title: 'Popular Courses', count: 3 } },
          { type: 'TestimonialsSection', is_visible: true, props: {
            title: 'What Our Students Say',
            testimonials: [
              { name: 'Amit Sharma', role: 'JEE Cleared 2024', text: 'Best coaching ever! The video quality and teacher explanations are outstanding.', avatar: '👨‍💻' },
              { name: 'Sneha Patel', role: 'Software Engineer', text: 'The coding courses helped me crack my dream job. Highly recommended!', avatar: '👩‍💼' },
              { name: 'Rohit Singh', role: 'CA Student', text: 'Affordable and excellent content. The certificates look great on my resume.', avatar: '🎓' },
            ],
          }},
          { type: 'ContactSection', is_visible: true, props: { title: 'Ready to Start Learning?', subtext: 'Join Chirag Academy today. No credit card required for free courses.' } },
        ],
      },
    });

    // ============================================================
    // 9. CATEGORY
    // ============================================================
    const [category] = await Category.findOrCreate({
      where: { tenant_id: tenant.id, slug: 'mathematics' },
      defaults: {
        tenant_id: tenant.id,
        name: 'Mathematics',
        slug: 'mathematics',
        description: 'Master math from basics to advanced',
        icon: '📐', color: '#6366f1',
      },
    });

    const [category2] = await Category.findOrCreate({
      where: { tenant_id: tenant.id, slug: 'coding' },
      defaults: {
        tenant_id: tenant.id,
        name: 'Coding & Programming',
        slug: 'coding',
        description: 'Learn to code from scratch',
        icon: '💻', color: '#0ea5e9',
      },
    });

    // ============================================================
    // 10. SAMPLE COURSE 1 — Free
    // ============================================================
    const [course1] = await Course.findOrCreate({
      where: { tenant_id: tenant.id, slug: 'class-10-maths-free' },
      defaults: {
        tenant_id: tenant.id,
        instructor_id: instructor.id,
        category_id: category.id,
        title: 'Class 10 Mathematics — Complete Course',
        slug: 'class-10-maths-free',
        description: 'Complete CBSE Class 10 Mathematics course covering all chapters with practice questions and model papers.',
        short_description: 'CBSE Class 10 Maths — All chapters, solved examples, practice tests.',
        price: 0,
        is_free: true,
        level: 'beginner',
        language: 'hi',
        status: 'published',
        has_certificate: true,
        total_duration_minutes: 480,
        total_students: 124,
        average_rating: 4.8,
        what_you_learn: ['Number Systems', 'Algebra', 'Geometry', 'Trigonometry', 'Statistics'],
        tags: ['cbse', 'class10', 'maths', 'free'],
      },
    });

    // Modules for Course 1
    const [mod1] = await Module.findOrCreate({
      where: { course_id: course1.id, title: 'Chapter 1 — Real Numbers' },
      defaults: { course_id: course1.id, title: 'Chapter 1 — Real Numbers', sort_order: 1, drip_days: 0 },
    });

    await Lesson.findOrCreate({
      where: { module_id: mod1.id, title: 'Introduction to Real Numbers' },
      defaults: {
        module_id: mod1.id, title: 'Introduction to Real Numbers',
        content_type: 'video', content_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        duration_minutes: 25, is_preview: true, sort_order: 1,
        video_provider: 'youtube',
      },
    });

    await Lesson.findOrCreate({
      where: { module_id: mod1.id, title: 'Euclid\'s Division Lemma' },
      defaults: {
        module_id: mod1.id, title: 'Euclid\'s Division Lemma',
        content_type: 'video', content_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        duration_minutes: 30, is_preview: false, sort_order: 2,
        video_provider: 'youtube',
      },
    });

    await Lesson.findOrCreate({
      where: { module_id: mod1.id, title: 'Practice Questions PDF' },
      defaults: {
        module_id: mod1.id, title: 'Practice Questions PDF',
        content_type: 'pdf', content_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        duration_minutes: 0, is_preview: false, sort_order: 3,
      },
    });

    const [mod2] = await Module.findOrCreate({
      where: { course_id: course1.id, title: 'Chapter 2 — Polynomials' },
      defaults: { course_id: course1.id, title: 'Chapter 2 — Polynomials', sort_order: 2, drip_days: 3 },
    });

    await Lesson.findOrCreate({
      where: { module_id: mod2.id, title: 'What are Polynomials?' },
      defaults: {
        module_id: mod2.id, title: 'What are Polynomials?',
        content_type: 'video', content_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        duration_minutes: 20, is_preview: true, sort_order: 1,
        video_provider: 'youtube',
      },
    });

    console.log('✅ Course 1 created → Class 10 Maths (FREE)');

    // ============================================================
    // 11. SAMPLE COURSE 2 — Paid
    // ============================================================
    const [course2] = await Course.findOrCreate({
      where: { tenant_id: tenant.id, slug: 'python-full-course' },
      defaults: {
        tenant_id: tenant.id,
        instructor_id: instructor.id,
        category_id: category2.id,
        title: 'Python Programming — Zero to Hero',
        slug: 'python-full-course',
        description: 'Learn Python from scratch. Covers fundamentals, OOP, file handling, APIs, and real projects.',
        short_description: 'Complete Python course for beginners to advanced. Build real projects.',
        price: 1999,
        compare_price: 4999,
        is_free: false,
        level: 'beginner',
        language: 'en',
        status: 'published',
        has_certificate: true,
        total_duration_minutes: 720,
        total_students: 89,
        average_rating: 4.9,
        what_you_learn: ['Python Basics', 'OOP Concepts', 'File Handling', 'REST APIs', 'Django Intro'],
        tags: ['python', 'programming', 'beginner', 'coding'],
      },
    });

    const [pyMod1] = await Module.findOrCreate({
      where: { course_id: course2.id, title: 'Module 1 — Python Basics' },
      defaults: { course_id: course2.id, title: 'Module 1 — Python Basics', sort_order: 1, drip_days: 0 },
    });

    await Lesson.findOrCreate({
      where: { module_id: pyMod1.id, title: 'Installing Python & VS Code' },
      defaults: {
        module_id: pyMod1.id, title: 'Installing Python & VS Code',
        content_type: 'video', content_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        duration_minutes: 15, is_preview: true, sort_order: 1,
        video_provider: 'youtube',
      },
    });

    await Lesson.findOrCreate({
      where: { module_id: pyMod1.id, title: 'Variables and Data Types' },
      defaults: {
        module_id: pyMod1.id, title: 'Variables and Data Types',
        content_type: 'video', content_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        duration_minutes: 35, is_preview: false, sort_order: 2,
        video_provider: 'youtube',
      },
    });

    console.log('✅ Course 2 created → Python Full Course (₹1999)');

    // ============================================================
    // FINAL SUMMARY
    // ============================================================
    console.log('\n');
    console.log('═══════════════════════════════════════════════════');
    console.log('        🎉  SEED COMPLETE — Login Credentials       ');
    console.log('═══════════════════════════════════════════════════');
    console.log('');
    console.log('  Role          Email                  Password    ');
    console.log('  ─────────────────────────────────────────────── ');
    console.log('  Super Admin   superadmin@lms.com     Admin@123   ');
    console.log('  Org Admin     admin@chirag.com        Admin@123   ');
    console.log('  Instructor    teacher@chirag.com      Teacher@123 ');
    console.log('  Student       student@chirag.com      Student@123 ');
    console.log('');
    console.log('  URLs:');
    console.log('  🌐 Website    → http://localhost:3000');
    console.log('  🎓 Student    → http://localhost:3000/login');
    console.log('  🏢 Admin      → http://localhost:3000/admin');
    console.log('  🔧 Builder    → http://localhost:3000/admin/builder');
    console.log('═══════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('\n❌ Seed failed:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
}

seed();
