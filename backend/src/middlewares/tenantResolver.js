const { Tenant } = require('../models');
const { Op } = require('sequelize');

const tenantResolver = async (req, res, next) => {
  try {
    // 1. Get hostname (e.g., 'chirag.localhost' or 'academy.com')
    // Frontend sends 'X-Tenant-Domain' header as an override for dev/proxy convenience
    const domainHeader = req.headers['x-tenant-domain'];
    const hostname = domainHeader || req.hostname;
    
    // Skip tenant resolution for super admin routes
    if (req.path.startsWith('/api/saas')) {
      return next();
    }

    // 2. Extract subdomain or use full hostname for custom domain
    // Example: 'chirag.platform.com' -> subdomain 'chirag'
    // Example: 'localhost' -> we'll treat it as a special case or ignore
    let subdomain = '';
    const platformDomain = process.env.PLATFORM_DOMAIN || 'platform.com';

    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === platformDomain) {
      // IN DEVELOPMENT: Default to the first tenant if on localhost for easy testing
      if (process.env.NODE_ENV === 'development') {
        const firstTenant = await Tenant.findOne();
        if (firstTenant) {
          req.tenant = firstTenant;
          return next();
        }
      }
      return next();
    }


    if (hostname.endsWith(platformDomain)) {
      subdomain = hostname.replace(`.${platformDomain}`, '');
    } else if (hostname.endsWith('.localhost')) {
      // Handle local dev like 'chirag.localhost'
      subdomain = hostname.replace('.localhost', '');
    } else {
      // Likely a custom domain
      subdomain = null; 
    }

    // 3. Find tenant in DB
    const tenant = await Tenant.findOne({
      where: {
        [Op.or]: [
          subdomain ? { subdomain: subdomain.toLowerCase() } : null,
          { custom_domain: hostname.toLowerCase() }
        ].filter(Boolean)
      }
    });

    if (!tenant) {
      // If we are on a route that REQUIRE a tenant (like /api/public/website), and none found
      if (req.path.startsWith('/api/public') || req.path.startsWith('/api/student') || req.path.startsWith('/api/admin')) {
         return res.status(404).json({ success: false, message: `Tenant not found for domain: ${hostname}` });
      }
      return next();
    }

    if (tenant.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Tenant account is suspended.' });
    }

    // Attach tenant to the request
    req.tenant = tenant;
    next();
  } catch (error) {
    console.error('Tenant resolution error:', error);
    res.status(500).json({ success: false, message: 'Internal server error during tenant resolution' });
  }
};

module.exports = { tenantResolver };
