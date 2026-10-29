import { Router } from 'express';
import { getRsvps, createRsvp } from '../controllers/rsvp.controller';

const router = Router();

router.get('/', getRsvps);
router.post('/', createRsvp);

export default router;

