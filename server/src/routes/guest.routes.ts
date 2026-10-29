import { Router } from 'express';
import { getGuests, createGuest, deleteGuest } from '../controllers/guest.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', getGuests);
router.post('/', authMiddleware, createGuest);
router.delete('/:id', authMiddleware, deleteGuest);

export default router;

