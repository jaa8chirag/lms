const { WebsiteSettings, Page, Tenant } = require('../models');
const { uploadToS3 } = require('../services/storageService');

/**
 * GET /api/public/website
 * Called by the frontend to load tenant theme & page data for the public website.
 * This is the core endpoint for rendering the tenant's generated website.
 */
const getPublicWebsiteData = async (req, res) => {
  try {
    const tenant = req.tenant;

    const settings = await WebsiteSettings.findOne({ where: { tenant_id: tenant.id } });
    const pages = await Page.findAll({
      where: { tenant_id: tenant.id, is_published: true },
      attributes: ['id', 'title', 'slug', 'sort_order'],
      order: [['sort_order', 'ASC']],
    });

    const { Course, User } = require('../models');
    const courses = await Course.findAll({
      where: { tenant_id: tenant.id, status: 'published' },
      include: [{ model: User, as: 'instructor', attributes: ['name', 'avatar_url'] }],
      order: [['created_at', 'DESC']],
      limit: 6
    });

    res.json({
      success: true,
      tenant: { id: tenant.id, name: tenant.name, subdomain: tenant.subdomain },
      settings,
      nav_pages: pages,
      courses
    });
  } catch (error) {
    console.error('Get website data error:', error);
    res.status(500).json({ success: false, message: 'Failed to load website.' });
  }
};

/**
 * GET /api/public/pages/:slug
 * Returns a specific page's section JSON for the website builder renderer.
 */
const getPageBySlug = async (req, res) => {
  try {
    const page = await Page.findOne({
      where: { tenant_id: req.tenant.id, slug: req.params.slug, is_published: true },
    });

    if (!page) return res.status(404).json({ success: false, message: 'Page not found.' });

    res.json({ success: true, page });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load page.' });
  }
};

/**
 * PUT /api/admin/website/settings
 * Update the branding/theme for the tenant's website.
 */
const updateWebsiteSettings = async (req, res) => {
  try {
    const {
      primary_color, secondary_color, accent_color, font_heading, font_body,
      active_template, meta_title, meta_description, meta_keywords,
      google_analytics_id, facebook_pixel_id, social_links, contact_info, custom_css,
    } = req.body;

    let logo_url, favicon_url;

    if (req.files?.logo) {
      logo_url = await uploadToS3(req.files.logo[0], `tenants/${req.tenant.id}/brand`);
    }
    if (req.files?.favicon) {
      favicon_url = await uploadToS3(req.files.favicon[0], `tenants/${req.tenant.id}/brand`);
    }

    const updateData = {
      primary_color, secondary_color, accent_color, font_heading, font_body,
      active_template, meta_title, meta_description, meta_keywords,
      google_analytics_id, facebook_pixel_id, custom_css,
      social_links: social_links ? JSON.parse(social_links) : undefined,
      contact_info: contact_info ? JSON.parse(contact_info) : undefined,
    };

    if (logo_url) updateData.logo_url = logo_url;
    if (favicon_url) updateData.favicon_url = favicon_url;

    // Remove undefined fields
    Object.keys(updateData).forEach(k => updateData[k] === undefined && delete updateData[k]);

    const [settings] = await WebsiteSettings.upsert({
      tenant_id: req.tenant.id,
      ...updateData,
    });

    res.json({ success: true, message: 'Website settings updated.', settings });
  } catch (error) {
    console.error('Update website settings error:', error);
    res.status(500).json({ success: false, message: 'Failed to update settings.' });
  }
};

/**
 * GET /api/admin/website/pages
 * Lists all pages for the tenant.
 */
const getAdminPages = async (req, res) => {
  try {
    const pages = await Page.findAll({
      where: { tenant_id: req.tenant.id },
      order: [['sort_order', 'ASC']],
    });
    res.json({ success: true, pages });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch pages.' });
  }
};

/**
 * PUT /api/admin/website/pages/:id
 * Save the Website Builder's section JSON for a page.
 * This is the most critical builder endpoint — saves drag-and-drop output.
 */
const savePage = async (req, res) => {
  try {
    const { title, sections, meta_title, meta_description, is_published } = req.body;
    const page = await Page.findOne({ where: { id: req.params.id, tenant_id: req.tenant.id } });

    if (!page) return res.status(404).json({ success: false, message: 'Page not found.' });

    await page.update({
      title: title || page.title,
      sections: sections || page.sections,
      meta_title,
      meta_description,
      is_published: is_published !== undefined ? is_published : page.is_published,
    });

    res.json({ success: true, message: 'Page saved successfully.', page });
  } catch (error) {
    console.error('Save page error:', error);
    res.status(500).json({ success: false, message: 'Failed to save page.' });
  }
};

/**
 * POST /api/admin/website/pages
 * Create a new page (e.g., a blog post or custom landing page).
 */
const createPage = async (req, res) => {
  try {
    const { title, slug, sections, meta_title, meta_description } = req.body;

    const existing = await Page.findOne({ where: { tenant_id: req.tenant.id, slug } });
    if (existing) return res.status(409).json({ success: false, message: 'A page with this URL already exists.' });

    const pageCount = await Page.count({ where: { tenant_id: req.tenant.id } });
    const page = await Page.create({
      tenant_id: req.tenant.id, title, slug,
      sections: sections || [],
      meta_title, meta_description,
      sort_order: pageCount + 1,
      is_published: false,
    });

    res.status(201).json({ success: true, page });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create page.' });
  }
};

/**
 * GET /api/public/sitemap/:tenantSubdomain
 * Auto-generates an XML sitemap for SEO. Called by public crawlers.
 */
const generateSitemap = async (req, res) => {
  try {
    const tenant = req.tenant;
    const baseUrl = tenant.custom_domain
      ? `https://${tenant.custom_domain}`
      : `https://${tenant.subdomain}.${process.env.PLATFORM_DOMAIN}`;

    const pages = await Page.findAll({ where: { tenant_id: tenant.id, is_published: true }, attributes: ['slug', 'updated_at'] });
    const courses = await Course.findAll({ where: { tenant_id: tenant.id, status: 'published' }, attributes: ['slug', 'updated_at'] });

    const urls = [
      `<url><loc>${baseUrl}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
      `<url><loc>${baseUrl}/courses</loc><changefreq>daily</changefreq><priority>0.9</priority></url>`,
      ...pages.map(p => `<url><loc>${baseUrl}/${p.slug}</loc><lastmod>${p.updated_at.toISOString()}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`),
      ...courses.map(c => `<url><loc>${baseUrl}/course/${c.slug}</loc><lastmod>${c.updated_at.toISOString()}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`),
    ];

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`;

    res.set('Content-Type', 'application/xml');
    res.send(sitemap);
  } catch (error) {
    res.status(500).send('Failed to generate sitemap.');
  }
};

/**
 * GET /api/admin/website/settings
 * Fetch current website settings for the admin builder.
 */
const getWebsiteSettings = async (req, res) => {
  try {
    const settings = await WebsiteSettings.findOne({ where: { tenant_id: req.tenant.id } });
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch settings.' });
  }
};

/**
 * GET /api/public/courses
 * Returns a list of published courses for the website.
 */
const getPublicCourses = async (req, res) => {
  try {
    const { Course, User, Category } = require('../models');
    const { limit = 10, sort = 'newest' } = req.query;

    console.log('Fetching public courses for tenant:', req.tenant?.id, 'at hostname:', req.hostname);

    let order = [['created_at', 'DESC']];
    if (sort === 'popular') order = [['created_at', 'ASC']]; // Temporary logic

    const courses = await Course.findAll({
      where: { tenant_id: req.tenant.id, status: 'published' },
      include: [
        { model: User, as: 'instructor', attributes: ['name', 'avatar_url'] },
        { model: Category, as: 'category', attributes: ['name', 'slug'] }
      ],
      limit: parseInt(limit),
      order
    });

    res.json({ success: true, courses });
  } catch (error) {
    console.error('Get public courses error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch courses.' });
  }
};

/**
 * GET /api/public/courses/:slug
 */
const getCourseBySlug = async (req, res) => {
  try {
    const { Course, User, Category, Module, Lesson, Enrollment } = require('../models');
    const course = await Course.findOne({
      where: { tenant_id: req.tenant.id, slug: req.params.slug, status: 'published' },
      include: [
        { model: User, as: 'instructor', attributes: ['name', 'avatar_url', 'bio'] },
        { model: Category, as: 'category', attributes: ['name', 'slug'] },
        { 
          model: Module, 
          as: 'modules',
          include: [{ model: Lesson, as: 'lessons', attributes: ['title', 'duration_minutes', 'content_type', 'is_preview'] }]
        }
      ],
      order: [[{ model: Module, as: 'modules' }, 'sort_order', 'ASC']]
    });

    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    // NEW: Check if current user is enrolled
    let is_enrolled = false;
    if (req.user) {
      const enrollment = await Enrollment.findOne({
        where: { user_id: req.user.id, course_id: course.id }
      });
      is_enrolled = !!enrollment;
    }

    res.json({ success: true, course: { ...course.toJSON(), is_enrolled } });
  } catch (error) {
    console.error('Get course detail error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch course details.' });
  }
};

module.exports = {
  getPublicWebsiteData,
  getPublicCourses,
  getCourseBySlug,
  getPageBySlug,
  getWebsiteSettings,
  updateWebsiteSettings,
  getAdminPages,
  savePage,
  createPage,
  generateSitemap,
};
