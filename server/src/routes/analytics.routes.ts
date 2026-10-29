import { Router } from 'express';
import { getAnalytics } from '../controllers/analytics.controller';
import { authMiddleware, adminOnly } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authMiddleware, adminOnly, getAnalytics);

export default router;

