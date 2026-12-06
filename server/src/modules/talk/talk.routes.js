import { Router } from 'express';

const router = Router();

// TODO: implement the talk module (see Backlog / Sprint Plan).
router.get('/', (_req, res) => {
  res.status(501).json({ module: 'talk', status: 'not_implemented' });
});

export default router;
