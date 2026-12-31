import connectPgSimple from 'connect-pg-simple';
import session from 'express-session';
import pool from './db.js';

if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET is missing from .env');
}

const PgStore = connectPgSimple(session);

const sessionMiddleware = session({
  name: 'sid',
  secret: process.env.SESSION_SECRET,
  store: new PgStore({ pool }), // saved in the "session" table
  resave: false,
  saveUninitialized: false, // no session until someone logs in
  cookie: {
    httpOnly: true, // JavaScript in the browser can't read it
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // HTTPS only when live
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
});

export default sessionMiddleware;
