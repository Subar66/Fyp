import { Router } from 'express';

const router = Router();

// TODO: implement the play module (see Backlog / Sprint Plan).
router.get('/', (_req, res) => {
  res.status(501).json({ module: 'play', status: 'not_implemented' });
});

export default router;
