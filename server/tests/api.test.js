import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { pool } from '../src/db/pool.js';

const app = createApp();
after(() => pool.end());

describe('health', () => {
  it('GET /api/health returns ok and reports the database state', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.db, 'up');
    assert.equal(res.body.php, 'up');
  });
});

describe('routing', () => {
  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nope');
    assert.equal(res.status, 404);
    assert.match(res.body.error, /not found/i);
  });

  it('Node module placeholders respond 501 until implemented', async () => {
    const res = await request(app).get('/api/rank');
    assert.equal(res.status, 501);
    assert.equal(res.body.module, 'rank');
  });

  it('Book and Shop are proxied to PHP (501 until built)', async () => {
    for (const path of ['/api/book', '/api/shop']) {
      const res = await request(app).get(path);
      assert.equal(res.status, 501);
      assert.match(res.headers['content-type'], /json/);
    }
  });
});
