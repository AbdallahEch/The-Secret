// Runs schema.sql on the database set in .env. Use: npm run db:schema
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const sql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
const client = new pg.Client();

try {
  await client.connect();
  await client.query(sql);
  const { rows } = await client.query(
    "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename"
  );
  console.log(`schema.sql ran on "${client.database}".`);
  console.log('Tables:', rows.map((row) => row.tablename).join(', ') || 'none');
} catch (error) {
  console.error('Could not run schema.sql:', error.message || error.code);
  process.exitCode = 1;
} finally {
  await client.end();
}
