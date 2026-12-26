import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { pool } from '../src/db/pool.js';

const app = createApp();
afterAll(() => pool.end());

describe('health', () => {
  it('GET /api/health returns ok and reports the database state', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('up');
    expect(res.body.php).toBe('up');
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

  it('Book and Shop are proxied to PHP (501 until built)', async () => {
    for (const path of ['/api/book', '/api/shop']) {
      const res = await request(app).get(path);
      expect(res.status).toBe(501);
      expect(res.headers['content-type']).toMatch(/json/);
    }
  });
});
