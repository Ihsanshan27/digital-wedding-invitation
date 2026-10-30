import { Router } from 'express';
import {
  getGuests,
  createGuest,
  deleteGuest,
  getCheckInData,
  checkInGuest,
  toggleGuestAttendance,
} from '../controllers/guest.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { rateLimiter } from '../middlewares/rateLimit.middleware';

const router = Router();

// Endpoint check-in QR Code (publik, tetapi dilindungi rate limiter)
router.get('/check-in-data/:slug', rateLimiter, getCheckInData);
router.post('/verify-qr', rateLimiter, checkInGuest);
router.put('/:id/toggle-attendance', rateLimiter, toggleGuestAttendance);

// Protected routes untuk admin & klien pemilik
router.get('/', authMiddleware, getGuests);
router.post('/', authMiddleware, createGuest);
router.delete('/:id', authMiddleware, deleteGuest);

export default router;
