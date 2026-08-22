import 'dotenv/config';
import { databaseConfigured, pool } from '../db/pool.js';

if (!databaseConfigured) {
  console.error('DATABASE_URL is missing. Create backend/.env from backend/.env.example first.');
  process.exit(1);
}

try {
  const connection = await pool.query('SELECT current_database() AS database, current_user AS user');
  const tables = await pool.query(`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`);
  console.log(`Connected to database: ${connection.rows[0].database} as ${connection.rows[0].user}`);
  console.log(`Tables: ${tables.rows.map((row) => row.table_name).join(', ') || 'none'}`);
  await pool.end();
} catch (error) {
  console.error(`Database check failed: ${error.message}`);
  await pool.end();
  process.exit(1);
}
