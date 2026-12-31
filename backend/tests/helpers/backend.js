import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const backendDir = fileURLToPath(new URL('../../', import.meta.url));

async function freePort() {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  server.close();
  await once(server, 'close');
  return port;
}

/** Starts an empty in-memory Postgres. Tests never load .env or use the real database. */
export async function startDatabase() {
  const db = new PGlite();
  const port = await freePort();
  const socket = new PGLiteSocketServer({ db, port, host: '127.0.0.1', maxConnections: 10 });
  await socket.start();

  const env = {
    ...process.env,
    PGHOST: '127.0.0.1',
    PGPORT: String(port),
    PGUSER: 'postgres',
    PGPASSWORD: 'test',
    PGDATABASE: 'postgres',
    SESSION_SECRET: 'test-secret',
    NODE_ENV: 'test',
  };

  return {
    db,
    env,
    // Does the same as "npm run db:schema".
    async runSchema() {
      const { stdout } = await promisify(execFile)(process.execPath, ['db/run-schema.js'], {
        cwd: backendDir,
        env,
      });
      return stdout;
    },
    async stop() {
      await socket.stop();
      await db.close();
    },
  };
}

/** Starts the real server.js and returns helpers to call and stop it. */
export async function startServer(env) {
  const port = await freePort();
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: backendDir,
    env: { ...env, PORT: String(port) },
  });

  let output = '';
  await new Promise((resolve, reject) => {
    const onData = (chunk) => {
      output += chunk;
      if (output.includes('Server running')) resolve();
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.once('exit', () => reject(new Error(`Server did not start:\n${output}`)));
  });

  return {
    async request(method, path, { body, cookie } = {}) {
      const res = await fetch(`http://localhost:${port}${path}`, {
        method,
        headers: {
          ...(body && { 'Content-Type': 'application/json' }),
          ...(cookie && { cookie }),
        },
        body: body && JSON.stringify(body),
      });
      const text = await res.text();
      const setCookie = res.headers.get('set-cookie');
      return {
        status: res.status,
        body: text ? JSON.parse(text) : null,
        setCookie,
        cookie: setCookie?.split(';')[0],
      };
    },
    async stop() {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    },
  };
}
