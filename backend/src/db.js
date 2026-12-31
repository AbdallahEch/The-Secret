import pg from 'pg';

// Reads PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE from .env.
const pool = new pg.Pool();

// Without this, losing an idle connection would crash the server.
pool.on('error', (error) => {
  console.error('Database connection error:', error.message);
});

export default pool;
