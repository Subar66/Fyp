import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { signToken } from '../src/middleware/auth.js';
import { pool } from '../src/db/pool.js';

const app = createApp();
afterAll(() => pool.end());

describe('health', () => {
  it('GET /api/health returns ok and reports the database state', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(['up', 'down']).toContain(res.body.db);
    expect(['up', 'down']).toContain(res.body.php);
  });
});

describe('routing', () => {
  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });

  it('Node module placeholders respond 501 until implemented', async () => {
    const res = await request(app).get('/api/rank');
    expect(res.status).toBe(501);
    expect(res.body.module).toBe('rank');
  });

  it('Book and Shop are proxied to PHP (502 JSON if PHP is down, 501 if up)', async () => {
    for (const path of ['/api/book', '/api/shop']) {
      const res = await request(app).get(path);
      expect([501, 502]).toContain(res.status);
      expect(res.headers['content-type']).toMatch(/json/);
    }
  });
});

describe('role-based access control', () => {
  it('rejects /api/admin without a token (401)', async () => {
    const res = await request(app).get('/api/admin');
    expect(res.status).toBe(401);
  });

  it('rejects a player token on /api/admin (403)', async () => {
    const token = signToken({ id: 1, role: 'player' });
    const res = await request(app).get('/api/admin').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('lets an admin token through to the (not yet built) admin module', async () => {
    const token = signToken({ id: 1, role: 'admin' });
    const res = await request(app).get('/api/admin').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(501);
  });
});
