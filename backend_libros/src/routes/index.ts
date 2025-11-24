import { Router, Request, Response } from 'express';
import authRoutes from '../modules/auth/routes';
import booksRoutes from '../modules/book/routes';
import loansRoutes from '../modules/loans/routes';

const router = Router();

router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/books', booksRoutes);
router.use('/loans', loansRoutes);

export default router;
