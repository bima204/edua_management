import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Baca .env dari root lalu folder api (sesuai tech.md)
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'edua_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: true,
  timezone: '+07:00',
  decimalNumbers: true,
});

export async function runMigrations() {
  const migrationsDir = path.join(__dirname, 'migrations');
  if (!fs.existsSync(migrationsDir)) return;

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const conn = await pool.getConnection();
  try {
    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await conn.query(sql);
      console.log(`[MIGRATE] OK: ${file}`);
    }
  } finally {
    conn.release();
  }
}

export async function verifyDatabase() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    console.log(
      `[DB] Terhubung ke MySQL (${process.env.DB_NAME || 'edua_management'} @ ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306})`
    );
  } finally {
    conn.release();
  }
}
