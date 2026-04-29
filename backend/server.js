'use strict';
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Initialize Express
const app = express();

// ============================================================
// 1. SECURITY MIDDLEWARES (Applied before routes)
// ============================================================
app.use(helmet()); // Sets security-related HTTP headers
app.use(compression()); // Gzip response bodies

// CORS: Allow requests from tenant frontends and SaaS admin
app.use(cors({
  origin: (origin, callback) => {
    const allowed = [
      process.env.FRONTEND_URL,
      process.env.SAAS_ADMIN_URL,
      /^https?:\/\/.*\.platform\.com$/,
      /^http:\/\/localhost:\d+$/, // Matches any localhost port
    ];
    if (!origin || allowed.some(p => p instanceof RegExp ? p.test(origin) : p === origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy blocked origin: ${origin}`));
    }
  },
  credentials: true,
}));

// Global rate limiter — 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api/', globalLimiter);

// Stricter limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts. Please try again later.' },
});
app.use('/api/auth/', authLimiter);

// ============================================================
// 2. STRIPE WEBHOOK — Must receive raw body BEFORE express.json()
// ============================================================
const paymentController = require('./src/controllers/paymentController');
app.post('/api/payments/stripe/webhook', express.raw({ type: 'application/json' }), paymentController.stripeWebhook);

// ============================================================
// 3. BODY PARSERS
// ============================================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================================
// 4. LOGGING
// ============================================================
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined')); // Production logging format
}

// ============================================================
// 5. MULTI-TENANT RESOLVER (Must run before all tenant routes)
// ============================================================
const { tenantResolver } = require('./src/middlewares/tenantResolver');
app.use('/api/', tenantResolver);

// ============================================================
// 6. STATIC FILES (local storage fallback)
// ============================================================
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============================================================
// 7. ROUTES
// ============================================================
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api', require('./src/routes/courseRoutes'));
app.use('/api/student', require('./src/routes/studentRoutes'));
app.use('/api/instructor', require('./src/routes/instructorRoutes'));
app.use('/api/payments', require('./src/routes/paymentRoutes'));
app.use('/api', require('./src/routes/websiteRoutes'));
app.use('/api/saas', require('./src/routes/saasRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));


// ============================================================
// 8. HEALTH CHECK
// ============================================================
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: process.env.NODE_ENV });
});

// ============================================================
// 9. GLOBAL ERROR HANDLER
// ============================================================
app.use((err, req, res, next) => {
  const fs = require('fs');
  const path = require('path');
  const logPath = path.join(__dirname, 'error_log.txt');
  const logMsg = `\n--- GLOBAL ERROR AT ${new Date().toISOString()} ---\n` + 
                 `Message: ${err.message}\n` + 
                 `Stack: ${err.stack}\n`;
  fs.appendFileSync(logPath, logMsg);

  console.error('Unhandled error:', err);

  if (err.name === 'SequelizeValidationError') {
    return res.status(422).json({
      success: false,
      message: 'Database validation error.',
      errors: err.errors.map(e => ({ field: e.path, message: e.message })),
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ success: false, message: 'A record with this value already exists.' });
  }

  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'An internal server error occurred.' : err.message,
  });
});

// 404 for unmatched routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// ============================================================
// 10. START SERVER & SYNC DATABASE
// ============================================================
const { sequelize } = require('./src/models');
const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    await sequelize.sync();
    console.log('✅ Database models synced.');

    const server = app.listen(PORT, () => {
      console.log(`🚀 SaaS LMS Backend running on http://localhost:${PORT}`);
    });

    // GRACEFUL SHUTDOWN
    process.on('SIGTERM', () => {
      console.log('SIGTERM signal received: closing HTTP server');
      server.close(() => console.log('HTTP server closed'));
    });
    process.on('SIGINT', () => {
      console.log('SIGINT signal received: closing HTTP server');
      server.close(() => console.log('HTTP server closed'));
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Port ${PORT} is already in use! Try running 'taskkill /F /IM node.exe'`);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
