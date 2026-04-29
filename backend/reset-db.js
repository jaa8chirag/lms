/**
 * Reset Database Script
 * Drops ALL tables in saas_lms and lets Sequelize recreate them fresh.
 * Run this when you get SequelizeUnknownConstraintError or schema conflicts.
 *
 * Usage:  node reset-db.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'saas_lms';

async function resetDatabase() {
  let connection;
  console.log('\n⚠️  SaaS LMS — Database Reset');
  console.log('================================');
  console.log(`This will DROP ALL TABLES in "${DB_NAME}" and recreate them.`);
  console.log('================================\n');

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: DB_NAME,
    });

    console.log('✅  Connected to MySQL.');

    // Disable FK checks so we can drop in any order
    await connection.query('SET FOREIGN_KEY_CHECKS = 0;');

    // Get all table names
    const [tables] = await connection.query(
      `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?`,
      [DB_NAME]
    );

    if (tables.length === 0) {
      console.log('ℹ️  No tables found — database is already empty.');
    } else {
      for (const { TABLE_NAME } of tables) {
        await connection.query(`DROP TABLE IF EXISTS \`${TABLE_NAME}\`;`);
        console.log(`   🗑️  Dropped: ${TABLE_NAME}`);
      }
    }

    // Re-enable FK checks
    await connection.query('SET FOREIGN_KEY_CHECKS = 1;');

    console.log('\n🎉  All tables dropped!');
    console.log('   Now run:  npm run dev');
    console.log('   Sequelize will recreate all tables fresh.\n');

  } catch (error) {
    console.error('\n❌  Reset failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

resetDatabase();
