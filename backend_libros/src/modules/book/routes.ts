import { Router } from 'express';
import {
  createBookHandler,
  updateBookHandler,
  deleteBookHandler,
  getBookHandler,
  listBooksHandler,
} from './controller';
import { requireAuth } from '../../middleware/auth';

const router = Router();

router.get('/', listBooksHandler);
router.get('/:id', getBookHandler);

router.post('/', requireAuth, createBookHandler);
router.put('/:id', requireAuth, updateBookHandler);
router.delete('/:id', requireAuth, deleteBookHandler);

export default router;
