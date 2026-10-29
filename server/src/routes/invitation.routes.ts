import { Router } from 'express';
import {
  getInvitationBySlug,
  listInvitations,
  createInvitation,
  updateInvitation,
  deleteInvitation,
} from '../controllers/invitation.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Public route to view invitation by slug
router.get('/:slug', getInvitationBySlug);

// Protected routes for dashboard management
router.get('/', authMiddleware, listInvitations);
router.post('/', authMiddleware, createInvitation);
router.put('/:slug', authMiddleware, updateInvitation);
router.delete('/:slug', authMiddleware, deleteInvitation);

export default router;

