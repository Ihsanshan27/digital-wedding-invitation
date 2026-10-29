import { Router } from 'express';
import { listUsers, createUser, updateUserRole, deleteUser } from '../controllers/user.controller';
import { authMiddleware, adminOnly } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication + admin role
router.use(authMiddleware, adminOnly);

router.get('/', listUsers);
router.post('/', createUser);
router.put('/:id/role', updateUserRole);
router.delete('/:id', deleteUser);

export default router;

