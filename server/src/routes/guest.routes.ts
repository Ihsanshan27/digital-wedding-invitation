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

const router = Router();

// Endpoint check-in QR Code (Dapat diakses oleh panitia resepsi / publik dengan slug)
router.get('/check-in-data/:slug', getCheckInData);
router.post('/verify-qr', checkInGuest);
router.put('/:id/toggle-attendance', toggleGuestAttendance);

// Protected routes untuk admin & klien pemilik
router.get('/', authMiddleware, getGuests);
router.post('/', authMiddleware, createGuest);
router.delete('/:id', authMiddleware, deleteGuest);

export default router;
