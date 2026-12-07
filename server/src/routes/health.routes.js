import { Router } from 'express';
import { isDbUp } from '../db/pool.js';
import { env } from '../config/env.js';

const router = Router();

async function isPhpUp() {
  try {
    const res = await fetch(`${env.phpApiUrl}/health`, { signal: AbortSignal.timeout(1000) });
    return res.ok;
  } catch {
    return false;
  }
}

router.get('/', async (_req, res) => {
  const [dbUp, phpUp] = await Promise.all([isDbUp(), isPhpUp()]);
  res.json({
    status: 'ok',
    service: 'rallyrank-api',
    db: dbUp ? 'up' : 'down',
    php: phpUp ? 'up' : 'down',
    uptimeSeconds: Math.round(process.uptime()),
    time: new Date().toISOString(),
  });
});

export default router;
