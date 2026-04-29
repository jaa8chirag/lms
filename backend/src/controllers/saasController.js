const { Op } = require('sequelize');
const { Tenant, User, SaasPlan, Payment, Course, Enrollment } = require('../models');

/**
 * GET /api/saas/dashboard
 * Super Admin revenue and platform-wide analytics dashboard.
 */
const getSaasDashboard = async (req, res) => {
  try {
    const [totalTenants, activeTenants, trialTenants, totalRevenue, totalUsers, totalCourses] = await Promise.all([
      Tenant.count(),
      Tenant.count({ where: { status: 'active' } }),
      Tenant.count({ where: { status: 'trial' } }),
      Payment.sum('amount', { where: { status: 'completed' } }),
      User.count({ where: { role: { [Op.ne]: 'super_admin' } } }),
      Course.count(),
    ]);

    // Monthly revenue for the past 12 months (for chart)
    const monthlyRevenue = await Payment.findAll({
      attributes: [
        [require('sequelize').fn('MONTH', require('sequelize').col('created_at')), 'month'],
        [require('sequelize').fn('YEAR', require('sequelize').col('created_at')), 'year'],
        [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'total'],
      ],
      where: {
        status: 'completed',
        created_at: { [Op.gte]: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) },
      },
      group: ['year', 'month'],
      order: [['year', 'ASC'], ['month', 'ASC']],
      raw: true,
    });

    // Recent tenants with owners
    const rawTenants = await Tenant.findAll({
      include: [{ model: SaasPlan, as: 'plan', attributes: ['name'] }],
      order: [['created_at', 'DESC']],
      limit: 10,
    });

    const tenantIds = rawTenants.map(t => t.id);
    const owners = await User.findAll({
      where: { tenant_id: { [Op.in]: tenantIds }, role: 'org_admin' },
      attributes: ['id', 'name', 'email', 'tenant_id'],
      raw: true
    });

    const ownerMap = {};
    owners.forEach(o => { ownerMap[o.tenant_id] = o; });

    const enrichedRecentTenants = rawTenants.map(t => ({
      ...t.toJSON(),
      owner: ownerMap[t.id] || null
    }));

    res.json({
      success: true,
      stats: {
        total_tenants: totalTenants,
        active_tenants: activeTenants,
        trial_tenants: trialTenants,
        total_revenue: totalRevenue || 0,
        total_users: totalUsers,
        total_courses: totalCourses,
      },
      monthly_revenue: monthlyRevenue,
      recent_tenants: enrichedRecentTenants,
    });
  } catch (error) {
    console.error('SaaS dashboard error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard data.' });
  }
};

/**
 * GET /api/saas/tenants
 * List all tenants with their plan and usage stats.
 */
const getAllTenants = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const where = {};
    if (status) where.status = status;
    if (search) where.name = { [Op.like]: `%${search}%` };

    const { rows: tenants, count } = await Tenant.findAndCountAll({
      where,
      include: [
        { model: SaasPlan, as: 'plan', attributes: ['name', 'price_monthly'] },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });

    // Attach primary admin (org_admin) & user counts
    const tenantIds = tenants.map(t => t.id);
    
    const [userCounts, owners] = await Promise.all([
      User.findAll({
        attributes: ['tenant_id', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']],
        where: { tenant_id: { [Op.in]: tenantIds } },
        group: ['tenant_id'],
        raw: true,
      }),
      User.findAll({
        where: { tenant_id: { [Op.in]: tenantIds }, role: 'org_admin' },
        attributes: ['id', 'name', 'email', 'tenant_id'],
        raw: true
      })
    ]);

    const userCountMap = {};
    userCounts.forEach(u => { userCountMap[u.tenant_id] = u.count; });

    const ownerMap = {};
    owners.forEach(o => { ownerMap[o.tenant_id] = o; });

    const enriched = tenants.map(t => ({
      ...t.toJSON(),
      user_count: userCountMap[t.id] || 0,
      owner: ownerMap[t.id] || null
    }));

    res.json({ success: true, tenants: enriched, total: count, page: parseInt(page), pages: Math.ceil(count / limit) });
  } catch (error) {
    console.error('Get all tenants error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch tenants.' });
  }
};

/**
 * PUT /api/saas/tenants/:id/status
 * Suspend, activate, or cancel a tenant account.
 */
const updateTenantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['active', 'suspended', 'cancelled', 'trial'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const tenant = await Tenant.findByPk(req.params.id);
    if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found.' });

    await tenant.update({ status });
    res.json({ success: true, message: `Tenant status updated to "${status}".`, tenant });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update tenant status.' });
  }
};

/**
 * GET /api/saas/plans
 * CRUD for SaaS subscription plans.
 */
const getPlans = async (req, res) => {
  try {
    const plans = await SaasPlan.findAll({ where: { is_active: true }, order: [['price_monthly', 'ASC']] });
    res.json({ success: true, plans });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch plans.' });
  }
};

const createPlan = async (req, res) => {
  try {
    const plan = await SaasPlan.create(req.body);
    res.status(201).json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create plan.' });
  }
};

const updatePlan = async (req, res) => {
  try {
    const plan = await SaasPlan.findByPk(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found.' });
    await plan.update(req.body);
    res.json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update plan.' });
  }
};

/**
 * DELETE /api/saas/tenants/:id
 * Permanently remove a tenant and its data.
 */
const deleteTenant = async (req, res) => {
  try {
    const tenant = await Tenant.findByPk(req.params.id);
    if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found.' });

    // In a real app, you might want to soft-delete or cascade delete carefully
    await tenant.destroy();
    res.json({ success: true, message: 'Tenant and all associated data deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete tenant.' });
  }
};

/**
 * GET /api/saas/transactions
 * View all payments across the entire platform.
 */
const getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { rows: transactions, count } = await Payment.findAndCountAll({
      include: [
        { model: User, as: 'student', attributes: ['name', 'email'] },
        { model: Course, as: 'course', attributes: ['title'] },
        { model: Tenant, attributes: ['name'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });

    res.json({
      success: true,
      transactions,
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions.' });
  }
};

/**
 * SUPPORT TICKETS
 */
const getSupportTickets = async (req, res) => {
  try {
    const { SupportTicket } = require('../models');
    const tickets = await SupportTicket.findAll({
      include: [
        { model: Tenant, attributes: ['name'] },
        { model: User, attributes: ['name', 'email'] }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json({ success: true, tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch support tickets.' });
  }
};

/**
 * GET /api/saas/tenants/:id/details
 * Detailed stats for a specific tenant.
 */
const getTenantDetails = async (req, res) => {
  try {
    const tenantId = req.params.id;
    const tenant = await Tenant.findByPk(tenantId, {
      include: [{ model: SaasPlan, as: 'plan' }]
    });

    if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found.' });

    const [userStats, courseStats, totalRevenue] = await Promise.all([
      User.findAll({
        attributes: ['role', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']],
        where: { tenant_id: tenantId },
        group: ['role'],
        raw: true
      }),
      Course.count({ where: { tenant_id: tenantId } }),
      Payment.sum('amount', { where: { tenant_id: tenantId, status: 'completed' } })
    ]);

    const owner = await User.findOne({ where: { tenant_id: tenantId, role: 'org_admin' }, attributes: ['name', 'email', 'created_at'] });

    res.json({
      success: true,
      tenant,
      owner,
      stats: {
        users: userStats,
        courses_count: courseStats,
        total_revenue: totalRevenue || 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch tenant details.' });
  }
};

module.exports = { 
  getSaasDashboard, 
  getAllTenants, 
  updateTenantStatus, 
  deleteTenant, 
  getPlans, 
  createPlan, 
  updatePlan,
  getTransactions,
  getSupportTickets,
  getTenantDetails
};

