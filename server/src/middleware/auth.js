import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pool } from '../db/pool.js';
import { HttpError } from '../utils/httpError.js';

export const ROLES = ['player', 'venue_manager', 'seller', 'admin'];

/** The jti (token id) is what logout stores, so one token can be cancelled on its own. */
export function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
    jwtid: randomUUID(),
  });
}

function readToken(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Authentication required');
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    if (!payload.jti || !payload.exp) throw new Error('Incomplete token');
    return payload;
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
}

/**
 * Requires a valid "Authorization: Bearer <token>" header. Sets req.user = { id, role }.
 * The role and status come from the database, not the token, so a suspension or a role change
 * works at once instead of when the token expires.
 */
export async function authenticate(req, _res, next) {
  const payload = readToken(req);
  const { rows } = await pool.query(
    `SELECT u.id, u.role FROM users u
     WHERE u.id = $1 AND u.is_active
       AND NOT EXISTS (SELECT 1 FROM revoked_tokens r WHERE r.jti = $2)`,
    [Number(payload.sub), payload.jti],
  );
  if (rows.length === 0) throw new HttpError(401, 'Invalid or expired token');
  req.user = rows[0];
  req.token = { jti: payload.jti, exp: payload.exp };
  next();
}

/** Role-based access control: requireRole('admin') or requireRole('seller', 'admin'). */
export const requireRole =
  (...allowed) =>
  (req, _res, next) => {
    if (!req.user) return next(new HttpError(401, 'Authentication required'));
    if (!allowed.includes(req.user.role))
      return next(new HttpError(403, 'Forbidden for your role'));
    return next();
  };
