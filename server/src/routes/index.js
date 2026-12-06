import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import healthRoutes from './health.routes.js';
import rankRoutes from '../modules/rank/rank.routes.js';
import playRoutes from '../modules/play/play.routes.js';
import bookRoutes from '../modules/book/book.routes.js';
import shopRoutes from '../modules/shop/shop.routes.js';
import talkRoutes from '../modules/talk/talk.routes.js';
import adminRoutes from '../modules/admin/admin.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/rank', rankRoutes);
router.use('/play', playRoutes);
router.use('/book', bookRoutes);
router.use('/shop', shopRoutes);
router.use('/talk', talkRoutes);
// Admin module is protected from day one: only administrators get through.
router.use('/admin', authenticate, requireRole('admin'), adminRoutes);

export default router;
