import { promisify } from 'node:util';
import bcrypt from 'bcrypt';
import { Router } from 'express';
import requireAuth from '../middleware/require-auth.js';
import { createUser, findUserByEmail, findUserById } from '../queries/users.js';

const router = Router();

const UNIQUE_VIOLATION = '23505'; // Postgres error code for a duplicate value

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// Starts a fresh session, so an old session id can't be reused after logging in.
async function startSession(req, userId) {
  await promisify(req.session.regenerate).call(req.session);
  req.session.userId = userId;
  await promisify(req.session.save).call(req.session);
}

router.post('/signup', async (req, res) => {
  const body = req.body ?? {};
  const details = {
    name: clean(body.name),
    familyName: clean(body.familyName),
    streetAddress: clean(body.streetAddress),
    city: clean(body.city),
    phoneNumber: clean(body.phoneNumber),
    email: clean(body.email).toLowerCase(),
  };
  const { password } = body;

  if (Object.values(details).some((value) => !value) || typeof password !== 'string') {
    return res.status(400).json({ error: 'Please fill in every field' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) {
    return res.status(400).json({ error: 'Please enter a valid email' });
  }
  // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'Password must be between 8 and 72 characters' });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  let user;
  try {
    user = await createUser({ ...details, passwordHash });
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return res.status(409).json({ error: 'This email is already registered' });
    }
    throw error;
  }

  await startSession(req, user.id);
  res.status(201).json({ user });
});

router.post('/login', async (req, res) => {
  const email = clean(req.body?.email).toLowerCase();
  const password = req.body?.password;

  if (!email || typeof password !== 'string') {
    return res.status(400).json({ error: 'Please enter your email and password' });
  }

  const user = await findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }

  await startSession(req, user.id);
  res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

router.post('/logout', async (req, res) => {
  await promisify(req.session.destroy).call(req.session);
  res.clearCookie('sid');
  res.status(204).end();
});

// The logged-in user. The frontend can call this after a page refresh.
router.get('/me', requireAuth, async (req, res) => {
  const user = await findUserById(req.session.userId);
  if (!user) return res.status(401).json({ error: 'Please log in first' });
  res.json({ user });
});

export default router;
