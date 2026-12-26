import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import healthRoutes from './health.routes.js';
import authRoutes from '../modules/auth/auth.routes.js';
import rankRoutes from '../modules/rank/rank.routes.js';
import playRoutes from '../modules/play/play.routes.js';
import talkRoutes from '../modules/talk/talk.routes.js';
import adminRoutes from '../modules/admin/admin.routes.js';
import { phpProxy } from './phpProxy.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/rank', rankRoutes);
router.use('/play', playRoutes);
// Book and Shop are served by the PHP API (see php-api/).
router.use(['/book', '/shop'], phpProxy());
router.use('/talk', talkRoutes);
// Admin module is protected from day one: only administrators get through.
router.use('/admin', authenticate, requireRole('admin'), adminRoutes);

export default router;
