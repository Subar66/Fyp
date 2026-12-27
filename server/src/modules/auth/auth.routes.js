import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { authenticate, signToken } from '../../middleware/auth.js';
import { HttpError } from '../../utils/httpError.js';

const router = Router();
const HASH_ROUNDS = 10;
const PUBLIC_FIELDS = 'id, name, email, role, location, email_verified, created_at';

const email = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .max(255, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

const registerSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, 'Name must have at least 2 characters')
    .max(100, 'Name must have at most 100 characters'),
  email,
  password: z
    .string({ error: 'Password is required' })
    .min(8, 'Password must have at least 8 characters')
    // bcrypt ignores everything after 72 bytes, so a longer password would be cut silently.
    .refine((p) => Buffer.byteLength(p) <= 72, 'Password is too long'),
});

const loginSchema = z.object({
  email,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
});

// Compared when the email is unknown, so both kinds of failed login take about the same time.
const DUMMY_HASH = bcrypt.hashSync('no-account-has-this-password', HASH_ROUNDS);

// Any "role" sent by the visitor is ignored: every new account is a player.
router.post('/register', async (req, res) => {
  const { name, email: address, password } = registerSchema.parse(req.body ?? {});
  const hash = await bcrypt.hash(password, HASH_ROUNDS);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING RETURNING ${PUBLIC_FIELDS}`,
    [name, address, hash],
  );
  if (rows.length === 0) throw new HttpError(409, 'An account with this email already exists');
  res.status(201).json({ user: rows[0], token: signToken(rows[0]) });
});

router.post('/login', async (req, res) => {
  const { email: address, password } = loginSchema.parse(req.body ?? {});
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_FIELDS}, password_hash, is_active FROM users WHERE email = $1`,
    [address],
  );
  const found = rows[0];
  const matches = await bcrypt.compare(password, found?.password_hash ?? DUMMY_HASH);
  if (!found || !matches) throw new HttpError(401, 'Email or password is incorrect');
  if (!found.is_active) throw new HttpError(403, 'This account is suspended');

  const { password_hash: _hash, is_active: _active, ...user } = found;
  res.json({ user, token: signToken(user) });
});

router.get('/me', authenticate, async (req, res) => {
  const { rows } = await pool.query(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = $1`, [
    req.user.id,
  ]);
  res.json({ user: rows[0] });
});

router.post('/logout', authenticate, async (req, res) => {
  await pool.query(
    `INSERT INTO revoked_tokens (jti, user_id, expires_at)
     VALUES ($1, $2, to_timestamp($3)) ON CONFLICT (jti) DO NOTHING`,
    [req.token.jti, req.user.id, req.token.exp],
  );
  await pool.query('DELETE FROM revoked_tokens WHERE expires_at < now()');
  res.status(204).end();
});

export default router;
