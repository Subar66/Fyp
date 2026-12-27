import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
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

after(() => pool.end());

describe('register (US01)', () => {
  it('creates a player, stores only a hash, and returns a working token', async () => {
    const email = newEmail();
    const res = await register({ name: 'New Player', email, password: PASSWORD });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.name, 'New Player');
    assert.equal(res.body.user.email, email);
    assert.equal(res.body.user.role, 'player');
    assert.doesNotMatch(JSON.stringify(res.body), /password|hash/i);

    const { rows } = await pool.query('SELECT password_hash FROM users WHERE email = $1', [email]);
    assert.match(rows[0].password_hash, /^\$2[aby]\$10\$/);
    assert.ok(!rows[0].password_hash.includes(PASSWORD));

    const me = await get('/api/auth/me', res.body.token);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, email);
  });

  it('ignores a role sent by the visitor', async () => {
    const res = await register({
      name: 'Sneaky',
      email: newEmail(),
      password: PASSWORD,
      role: 'admin',
    });
    assert.equal(res.body.user.role, 'player');
  });

  it('rejects a used email, even in different letter case (409)', async () => {
    const email = newEmail();
    await register({ name: 'First', email, password: PASSWORD });
    const res = await register({
      name: 'Second',
      email: email.toUpperCase(),
      password: PASSWORD,
    });
    assert.equal(res.status, 409);
  });

  const badInput = [
    ['no name', { email: 'a@b.com', password: PASSWORD }, 'name'],
    ['bad email', { name: 'Test', email: 'nope', password: PASSWORD }, 'email'],
    ['short password', { name: 'Test', email: 'a@b.com', password: 'short' }, 'password'],
    ['long password', { name: 'Test', email: 'a@b.com', password: 'x'.repeat(73) }, 'password'],
  ];
  for (const [name, body, field] of badInput) {
    it(`rejects ${name} (400) and names the field`, async () => {
      const res = await register(body);
      assert.equal(res.status, 400);
      assert.deepEqual(res.body.details[0].path, [field]);
    });
  }

  it('rejects an empty request (400)', async () => {
    assert.equal((await request(app).post('/api/auth/register')).status, 400);
  });
});

describe('login (US02)', () => {
  let email;
  before(async () => {
    email = newEmail();
    await register({ name: 'Login Test', email, password: PASSWORD });
  });

  it('accepts correct details and gives a token that expires', async () => {
    const res = await login({ email, password: PASSWORD });
    assert.equal(res.status, 200);
    assert.doesNotMatch(JSON.stringify(res.body), /password|hash/i);
    const { exp, iat } = jwt.decode(res.body.token);
    assert.equal(exp - iat, 3600);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await login({ email, password: 'wrong-password' });
    const unknown = await login({ email: newEmail(), password: PASSWORD });
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.deepEqual(wrong.body, unknown.body);
  });

  it('refuses a suspended account, and cancels its existing token', async () => {
    const { body } = await login({ email, password: PASSWORD });
    await pool.query('UPDATE users SET is_active = FALSE WHERE email = $1', [email]);
    assert.equal((await login({ email, password: PASSWORD })).status, 403);
    assert.equal((await get('/api/auth/me', body.token)).status, 401);
    assert.equal((await get('/api/book/whoami', body.token)).status, 401);
  });
});

describe('logout (US03)', () => {
  it('makes the token useless in Node and PHP, but not the other sessions', async () => {
    const email = newEmail();
    const first = (await register({ name: 'Two Devices', email, password: PASSWORD })).body.token;
    const second = (await login({ email, password: PASSWORD })).body.token;
    assert.equal((await get('/api/auth/me', first)).status, 200);
    assert.equal((await get('/api/book/whoami', first)).status, 200);

    assert.equal((await request(app).post('/api/auth/logout').set(bearer(first))).status, 204);

    assert.equal((await get('/api/auth/me', first)).status, 401);
    assert.equal((await get('/api/book/whoami', first)).status, 401);
    assert.equal((await get('/api/auth/me', second)).status, 200);
    assert.equal((await get('/api/book/whoami', second)).status, 200);
  });
});

describe('bad tokens are refused by Node and PHP', () => {
  const claims = (user) => ({ sub: String(user.id), role: 'admin', jti: 'x' });
  const badTokens = [
    ['expired', (u) => jwt.sign(claims(u), env.jwtSecret, { expiresIn: -10 })],
    ['signed with another secret', (u) => jwt.sign(claims(u), 'wrong', { expiresIn: '1h' })],
    ['unsigned', (u) => jwt.sign(claims(u), null, { algorithm: 'none', expiresIn: '1h' })],
    ['without an expiry', (u) => jwt.sign(claims(u), env.jwtSecret)],
    ['not a token', () => 'abc.def.ghi'],
  ];
  for (const [name, make] of badTokens) {
    it(name, async () => {
      const token = make(await createUser('admin'));
      assert.equal((await get('/api/auth/me', token)).status, 401);
      assert.equal((await get('/api/book/whoami', token)).status, 401);
    });
  }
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
      assert.equal((await request(app).get(path)).status, 401);
    });
    for (const role of ROLES) {
      it(`${path} as ${role}`, async () => {
        const { token } = await createUser(role);
        assert.equal((await get(path, token)).status, role === owner ? 501 : 403);
      });
    }
  }

  it('uses the current role from the database, not the role in the token', async () => {
    const admin = await createUser('admin');
    await pool.query(`UPDATE users SET role = 'player' WHERE id = $1`, [admin.id]);
    assert.equal((await get('/api/admin', admin.token)).status, 403);
    assert.equal((await get('/api/book/whoami', admin.token)).body.role, 'player');
  });
});
