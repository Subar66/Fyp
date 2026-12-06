import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export const ROLES = ['player', 'venue_manager', 'seller', 'admin'];

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/** Requires a valid "Authorization: Bearer <token>" header. Sets req.user = { id, role }. */
export function authenticate(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return next(new HttpError(401, 'Authentication required'));
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: Number(payload.sub), role: payload.role };
    return next();
  } catch {
    return next(new HttpError(401, 'Invalid or expired token'));
  }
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
