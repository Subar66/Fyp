import { randomUUID } from 'node:crypto';
import { pool } from '../src/db/pool.js';
import { signToken } from '../src/middleware/auth.js';

export const newEmail = () => `t-${randomUUID()}@rallyrank.test`;

/** Inserts a user straight into the test database and returns it with a valid token. */
export async function createUser(role = 'player') {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ('Test User', $1, 'not-a-real-hash', $2) RETURNING id, email, role`,
    [newEmail(), role],
  );
  return { ...rows[0], token: signToken(rows[0]) };
}

export const bearer = (token) => ({ Authorization: `Bearer ${token}` });
