import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  createReservationHandler,
  listMyReservationsHandler,
  cancelReservationHandler,
  createLoanHandler,
  listMyLoansHandler,
  returnLoanHandler,
} from './controller';

const router = Router();

router.post('/reservations', requireAuth, createReservationHandler);
router.get('/reservations/me', requireAuth, listMyReservationsHandler);
router.delete('/reservations/:id', requireAuth, cancelReservationHandler);

router.post('/', requireAuth, createLoanHandler);
router.get('/me', requireAuth, listMyLoansHandler);
router.post('/:id/return', requireAuth, returnLoanHandler);

export default router;
