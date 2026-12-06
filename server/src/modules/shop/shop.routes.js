import { Router } from 'express';

const router = Router();

// TODO: implement the shop module (see Backlog / Sprint Plan).
router.get('/', (_req, res) => {
  res.status(501).json({ module: 'shop', status: 'not_implemented' });
});

export default router;
