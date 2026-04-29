const { Sequelize } = require('sequelize');
require('dotenv').config();

/**
 * MySQL Database Connection using Sequelize ORM
 * Configured for production-level connection pooling and logging
 */
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,       // Maximum number of connections in pool
      min: 0,        // Minimum number of connections in pool
      acquire: 30000, // Maximum time (ms) to acquire a connection
      idle: 10000,    // Time (ms) a connection can be idle before release
    },
    define: {
      timestamps: true,      // Auto add createdAt, updatedAt
      underscored: true,     // Use snake_case column names
      freezeTableName: false,
    },
    timezone: '+05:30', // IST timezone
  }
);

module.exports = sequelize;
