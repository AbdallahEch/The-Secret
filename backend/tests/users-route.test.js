import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { startDatabase, startServer } from './helpers/backend.js';

const JANE = {
  name: 'Jane',
  familyName: 'Doe',
  streetAddress: '1 Main Street',
  city: 'Paris',
  phoneNumber: '0612345678',
  email: 'jane@example.com',
  password: 'secret123',
};

let database;
let server;

const signUp = (changes) =>
  server.request('POST', '/api/users/signup', { body: { ...JANE, ...changes } });
const logIn = (body, cookie) => server.request('POST', '/api/users/login', { body, cookie });
const getMe = (cookie) => server.request('GET', '/api/users/me', { cookie });
const countUsers = async () =>
  (await database.db.query('SELECT count(*)::int AS total FROM users')).rows[0].total;

before(async () => {
  database = await startDatabase();
  await database.runSchema();
  server = await startServer(database.env);
});

after(async () => {
  await server?.stop();
  await database?.stop();
});

beforeEach(() => database.db.exec('DELETE FROM session; DELETE FROM users;'));

describe('sign up', () => {
  it('saves the user and logs them in', async () => {
    const res = await signUp();

    assert.equal(res.status, 201);
    assert.deepEqual(Object.keys(res.body.user).sort(), ['email', 'id', 'name']);
    assert.match(res.setCookie, /HttpOnly/);
    assert.match(res.setCookie, /SameSite=Lax/);
    assert.equal((await getMe(res.cookie)).body.user.email, JANE.email);

    const { rows } = await database.db.query('SELECT * FROM users');
    assert.equal(rows.length, 1);
    assert.equal(rows[0].family_name, JANE.familyName);
    assert.equal(rows[0].street_address, JANE.streetAddress);
    assert.equal(rows[0].city, JANE.city);
    assert.equal(rows[0].phone_number, JANE.phoneNumber);
  });

  it('stores a hash instead of the password', async () => {
    await signUp();

    const { rows } = await database.db.query('SELECT password_hash FROM users');
    assert.match(rows[0].password_hash, /^\$2b\$12\$/);
  });

  it('always gives the customer role, even if another one is sent', async () => {
    await signUp({ role: 'admin' });

    const { rows } = await database.db.query('SELECT role FROM users');
    assert.equal(rows[0].role, 'customer');
  });

  it('refuses an email that is already registered, whatever its case', async () => {
    await signUp();
    const res = await signUp({ email: ' JANE@Example.com ' });

    assert.equal(res.status, 409);
    assert.equal(res.setCookie, null);
    assert.equal(await countUsers(), 1);
  });

  for (const field of Object.keys(JANE)) {
    it(`requires ${field}`, async () => {
      const res = await signUp({ [field]: undefined });

      assert.equal(res.status, 400);
      assert.equal(await countUsers(), 0);
    });
  }

  for (const [problem, changes] of Object.entries({
    'a blank field': { city: '   ' },
    'an invalid email': { email: 'not-an-email' },
    'a password under 8 characters': { password: 'short12' },
    'a password over 72 bytes': { password: 'a'.repeat(73) },
  })) {
    it(`refuses ${problem}`, async () => {
      assert.equal((await signUp(changes)).status, 400);
      assert.equal(await countUsers(), 0);
    });
  }
});

describe('log in', () => {
  it('logs in with the right password, whatever the case of the email', async () => {
    await signUp();
    const res = await logIn({ email: 'JANE@example.com', password: JANE.password });

    assert.equal(res.status, 200);
    assert.deepEqual(Object.keys(res.body.user).sort(), ['email', 'id', 'name']);
    assert.equal((await getMe(res.cookie)).status, 200);
  });

  it('gives the same reply for a wrong password and an unknown email', async () => {
    await signUp();
    const wrongPassword = await logIn({ email: JANE.email, password: 'wrong-password' });
    const unknownEmail = await logIn({ email: 'nobody@example.com', password: JANE.password });

    assert.equal(wrongPassword.status, 401);
    assert.equal(wrongPassword.setCookie, null);
    assert.equal(unknownEmail.status, 401);
    assert.deepEqual(wrongPassword.body, unknownEmail.body);
  });

  it('requires an email and a password', async () => {
    assert.equal((await logIn()).status, 400);
    assert.equal((await logIn({ email: JANE.email })).status, 400);
  });
});

describe('sessions', () => {
  it('refuses /me without a session, with a changed cookie, or once expired', async () => {
    const { cookie } = await signUp();

    assert.equal((await getMe()).status, 401);
    assert.equal((await getMe(`${cookie}x`)).status, 401);

    await database.db.exec("UPDATE session SET expire = now() - interval '1 day'");
    assert.equal((await getMe(cookie)).status, 401);
  });

  it('replaces the old session when logging in again', async () => {
    const first = await signUp();
    const second = await logIn({ email: JANE.email, password: JANE.password }, first.cookie);

    assert.notEqual(second.cookie, first.cookie);
    assert.equal((await getMe(first.cookie)).status, 401);
    assert.equal((await getMe(second.cookie)).status, 200);
  });

  it('refuses /me after the user is deleted', async () => {
    const { cookie } = await signUp();
    await database.db.exec('DELETE FROM users');

    assert.equal((await getMe(cookie)).status, 401);
  });

  it('ends the session on logout', async () => {
    const { cookie } = await signUp();
    const res = await server.request('POST', '/api/users/logout', { cookie });

    assert.equal(res.status, 204);
    assert.equal((await getMe(cookie)).status, 401);
  });

  it('survives a server restart', async () => {
    const { cookie } = await signUp();
    await server.stop();
    server = await startServer(database.env);

    assert.equal((await getMe(cookie)).status, 200);
  });
});
