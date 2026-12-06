import { Router } from 'express';

const router = Router();

// TODO: implement the admin module (see Backlog / Sprint Plan).
router.get('/', (_req, res) => {
  res.status(501).json({ module: 'admin', status: 'not_implemented' });
});

export default router;
