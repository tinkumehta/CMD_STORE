import 'dotenv/config';
import fs from 'fs';
import db from './db.js';

const statements = fs
  .readFileSync(new URL('./sql/reconciliation.sql', import.meta.url), 'utf8')
  .replace(/^--.*$/gm, '')
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);

try {
  for (const sql of statements) {
    console.log('Running:', sql.split('\n')[0]);
    await db.raw(sql);
  }
  console.log('Done. Reconciliation tables are ready.');
} catch (err) {
  console.error('FAILED:', err.sqlMessage || err.message);
  process.exitCode = 1;
} finally {
  await db.destroy();
}