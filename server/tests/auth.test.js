import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { pool } from '../src/db/pool.js';
import { ROLES } from '../src/middleware/auth.js';
import { bearer, createUser, newEmail } from './helpers.js';

const app = createApp();
const PASSWORD = 'Correct-horse-9';
const register = (body) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);
const get = (path, token) => request(app).get(path).set(bearer(token));

afterAll(() => pool.end());

describe('register (US01)', () => {
  it('creates a player, stores only a hash, and returns a working token', async () => {
    const email = newEmail();
    const res = await register({ name: 'New Player', email, password: PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'New Player', email, role: 'player' });
    expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i);

    const { rows } = await pool.query('SELECT password_hash FROM users WHERE email = $1', [email]);
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$10\$/);
    expect(rows[0].password_hash).not.toContain(PASSWORD);

    const me = await get('/api/auth/me', res.body.token);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);
  });

  it('ignores a role sent by the visitor', async () => {
    const res = await register({
      name: 'Sneaky',
      email: newEmail(),
      password: PASSWORD,
      role: 'admin',
    });
    expect(res.body.user.role).toBe('player');
  });

  it('rejects a used email, even in different letter case (409)', async () => {
    const email = newEmail();
    await register({ name: 'First', email, password: PASSWORD });
    const res = await register({
      name: 'Second',
      email: email.toUpperCase(),
      password: PASSWORD,
    });
    expect(res.status).toBe(409);
  });

  it.each([
    ['no name', { email: 'a@b.com', password: PASSWORD }, 'name'],
    ['bad email', { name: 'Test', email: 'nope', password: PASSWORD }, 'email'],
    ['short password', { name: 'Test', email: 'a@b.com', password: 'short' }, 'password'],
    ['long password', { name: 'Test', email: 'a@b.com', password: 'x'.repeat(73) }, 'password'],
  ])('rejects %s (400) and names the field', async (_case, body, field) => {
    const res = await register(body);
    expect(res.status).toBe(400);
    expect(res.body.details[0].path).toEqual([field]);
  });

  it('rejects an empty request (400)', async () => {
    expect((await request(app).post('/api/auth/register')).status).toBe(400);
  });
});

describe('login (US02)', () => {
  let email;
  beforeAll(async () => {
    email = newEmail();
    await register({ name: 'Login Test', email, password: PASSWORD });
  });

  it('accepts correct details and gives a token that expires', async () => {
    const res = await login({ email, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i);
    const { exp, iat } = jwt.decode(res.body.token);
    expect(exp - iat).toBe(3600);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await login({ email, password: 'wrong-password' });
    const unknown = await login({ email: newEmail(), password: PASSWORD });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('refuses a suspended account, and cancels its existing token', async () => {
    const { body } = await login({ email, password: PASSWORD });
    await pool.query('UPDATE users SET is_active = FALSE WHERE email = $1', [email]);
    expect((await login({ email, password: PASSWORD })).status).toBe(403);
    expect((await get('/api/auth/me', body.token)).status).toBe(401);
    expect((await get('/api/book/whoami', body.token)).status).toBe(401);
  });
});

describe('logout (US03)', () => {
  it('makes the token useless in Node and PHP, but not the other sessions', async () => {
    const email = newEmail();
    const first = (await register({ name: 'Two Devices', email, password: PASSWORD })).body.token;
    const second = (await login({ email, password: PASSWORD })).body.token;
    expect((await get('/api/auth/me', first)).status).toBe(200);
    expect((await get('/api/book/whoami', first)).status).toBe(200);

    expect((await request(app).post('/api/auth/logout').set(bearer(first))).status).toBe(204);

    expect((await get('/api/auth/me', first)).status).toBe(401);
    expect((await get('/api/book/whoami', first)).status).toBe(401);
    expect((await get('/api/auth/me', second)).status).toBe(200);
    expect((await get('/api/book/whoami', second)).status).toBe(200);
  });
});

describe('bad tokens are refused by Node and PHP', () => {
  const claims = (user) => ({ sub: String(user.id), role: 'admin', jti: 'x' });
  it.each([
    ['expired', (u) => jwt.sign(claims(u), env.jwtSecret, { expiresIn: -10 })],
    ['signed with another secret', (u) => jwt.sign(claims(u), 'wrong', { expiresIn: '1h' })],
    ['unsigned', (u) => jwt.sign(claims(u), null, { algorithm: 'none', expiresIn: '1h' })],
    ['without an expiry', (u) => jwt.sign(claims(u), env.jwtSecret)],
    ['not a token', () => 'abc.def.ghi'],
  ])('%s', async (_name, make) => {
    const token = make(await createUser('admin'));
    expect((await get('/api/auth/me', token)).status).toBe(401);
    expect((await get('/api/book/whoami', token)).status).toBe(401);
  });
});

describe('role x area matrix (US04)', () => {
  // 501 means the role was let in and the feature behind it is not built yet.
  const AREAS = {
    '/api/admin': 'admin', // Node
    '/api/book/manage': 'venue_manager', // PHP
    '/api/shop/manage': 'seller', // PHP
  };
  for (const [path, owner] of Object.entries(AREAS)) {
    it(`${path} needs a login (401)`, async () => {
      expect((await request(app).get(path)).status).toBe(401);
    });
    it.each(ROLES)(`${path} as %s`, async (role) => {
      const { token } = await createUser(role);
      expect((await get(path, token)).status).toBe(role === owner ? 501 : 403);
    });
  }

  it('uses the current role from the database, not the role in the token', async () => {
    const admin = await createUser('admin');
    await pool.query(`UPDATE users SET role = 'player' WHERE id = $1`, [admin.id]);
    expect((await get('/api/admin', admin.token)).status).toBe(403);
    expect((await get('/api/book/whoami', admin.token)).body.role).toBe('player');
  });
});
