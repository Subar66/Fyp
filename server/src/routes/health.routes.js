import { Router } from 'express';
import { isDbUp } from '../db/pool.js';

const router = Router();

router.get('/', async (_req, res) => {
  const db = (await isDbUp()) ? 'up' : 'down';
  res.json({
    status: 'ok',
    service: 'rallyrank-api',
    db,
    uptimeSeconds: Math.round(process.uptime()),
    time: new Date().toISOString(),
  });
});

export default router;
