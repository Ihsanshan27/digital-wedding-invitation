import { Router } from 'express';
import {
  getPaymentConfig,
  createCheckout,
  createManualPayment,
  handleMidtransWebhook,
  listOrders,
  approveManualPayment,
  togglePaymentFeature,
  bypassActivateInvitation,
} from '../controllers/payment.controller';
import { authMiddleware, adminOnly } from '../middlewares/auth.middleware';

const router = Router();

// Public endpoints
router.get('/config', getPaymentConfig);
router.post('/webhook', handleMidtransWebhook);

// Protected client/admin endpoints
router.post('/checkout', authMiddleware, createCheckout);
router.post('/manual', authMiddleware, createManualPayment);
router.post('/bypass-activate', authMiddleware, bypassActivateInvitation);
router.get('/orders', authMiddleware, listOrders);

// Admin / Developer only endpoints
router.put('/toggle-feature', authMiddleware, adminOnly, togglePaymentFeature);
router.put('/orders/:id/approve-manual', authMiddleware, adminOnly, approveManualPayment);

export default router;
