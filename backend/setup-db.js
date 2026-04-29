/**
 * Database Setup Script
 * Run this ONCE before starting the server:
 *   node setup-db.js
 *
 * This will:
 *  1. Connect to MySQL using root credentials from .env
 *  2. Create the `saas_lms` database if it doesn't exist
 *  3. Exit — Sequelize will then auto-create all tables on first `npm run dev`
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'saas_lms';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT) || 3306;

async function setupDatabase() {
  let connection;

  console.log('\n🔧 SaaS LMS — Database Setup');
  console.log('================================');
  console.log(`Host     : ${DB_HOST}:${DB_PORT}`);
  console.log(`User     : ${DB_USER}`);
  console.log(`Database : ${DB_NAME}`);
  console.log('================================\n');

  try {
    // Connect WITHOUT specifying a database (so we can create it)
    connection = await mysql.createConnection({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
    });

    console.log('✅  Connected to MySQL server.');

    // Create database if it doesn't exist
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
    console.log(`✅  Database "${DB_NAME}" is ready.`);

    // Verify
    const [rows] = await connection.query('SHOW DATABASES LIKE ?', [DB_NAME]);
    if (rows.length > 0) {
      console.log(`\n🎉  Success! Database "${DB_NAME}" created.`);
      console.log('   Now run:  npm run dev');
      console.log('   Sequelize will auto-create all tables on first start.\n');
    }

  } catch (error) {
    console.error('\n❌  Database setup failed!');
    console.error('   Error:', error.message);
    console.error('\n   Possible fixes:');
    console.error('   • Make sure MySQL is running (check XAMPP / MySQL Workbench / services)');
    console.error('   • Check DB_USER and DB_PASSWORD in your .env file');
    console.error(`   • Try: DB_PASSWORD= (blank password if MySQL root has no password)\n`);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

setupDatabase();
