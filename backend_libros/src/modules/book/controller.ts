import { Request, Response, NextFunction } from 'express';
import * as bookService from './service';
import {
  Book,
  PaginatedBooks,
  BookStatus,
  BookSortBy,
  SortDirection,
} from './model';

/**
 * @swagger
 * tags:
 *   name: Books
 *   description: Gestión de libros
 */

/**
 * @swagger
 * /books:
 *   get:
 *     summary: Listar libros con filtros, paginación y ordenamiento
 *     tags: [Books]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Búsqueda por título o autor
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filtrar por autor
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [AVAILABLE, RESERVED]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [title, author, publishedYear, createdAt]
 *           default: createdAt
 *       - in: query
 *         name: sortDir
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Lista paginada de libros
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedBooks'
 */
export async function listBooksHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { q, author, status, page, limit, sortBy, sortDir } = req.query;

    const parsedStatus: BookStatus | undefined =
      typeof status === 'string' && (status === 'AVAILABLE' || status === 'RESERVED')
        ? status
        : undefined;

    let parsedSortBy: BookSortBy | undefined;
    if (typeof sortBy === 'string') {
      if (
        sortBy === 'title' ||
        sortBy === 'author' ||
        sortBy === 'publishedYear' ||
        sortBy === 'createdAt'
      ) {
        parsedSortBy = sortBy;
      }
    }

    let parsedSortDir: SortDirection | undefined;
    if (typeof sortDir === 'string') {
      if (sortDir === 'asc' || sortDir === 'desc') {
        parsedSortDir = sortDir;
      }
    }

    const result: PaginatedBooks = await bookService.listBooks({
      q: typeof q === 'string' ? q : undefined,
      author: typeof author === 'string' ? author : undefined,
      status: parsedStatus,
      page: typeof page === 'string' ? Number(page) : undefined,
      limit: typeof limit === 'string' ? Number(limit) : undefined,
      sortBy: parsedSortBy,
      sortDir: parsedSortDir,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /books/{id}:
 *   get:
 *     summary: Obtener detalle de un libro
 *     tags: [Books]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Libro encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Book'
 *       404:
 *         description: Libro no encontrado
 */
export async function getBookHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const idParam = req.params.id;
    const id = Number(idParam);

    const book: Book = await bookService.getBookById(id);

    res.json(book);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /books:
 *   post:
 *     summary: Crear un nuevo libro
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - author
 *               - publishedYear
 *             properties:
 *               title:
 *                 type: string
 *               author:
 *                 type: string
 *               publishedYear:
 *                 type: integer
 *               status:
 *                 type: string
 *                 enum: [AVAILABLE, RESERVED]
 *     responses:
 *       201:
 *         description: Libro creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Book'
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 */
export async function createBookHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { title, author, publishedYear, status } = req.body;

    const book: Book = await bookService.createBook({
      title: typeof title === 'string' ? title : '',
      author: typeof author === 'string' ? author : '',
      publishedYear: Number(publishedYear),
      status: typeof status === 'string' ? (status as BookStatus) : undefined,
    });

    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /books/{id}:
 *   put:
 *     summary: Actualizar un libro
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - author
 *               - publishedYear
 *               - status
 *             properties:
 *               title:
 *                 type: string
 *               author:
 *                 type: string
 *               publishedYear:
 *                 type: integer
 *               status:
 *                 type: string
 *                 enum: [AVAILABLE, RESERVED]
 *     responses:
 *       200:
 *         description: Libro actualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Book'
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Libro no encontrado
 */
export async function updateBookHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const idParam = req.params.id;
    const id = Number(idParam);

    const { title, author, publishedYear, status } = req.body;

    const book: Book = await bookService.updateBook(id, {
      title: typeof title === 'string' ? title : '',
      author: typeof author === 'string' ? author : '',
      publishedYear: Number(publishedYear),
      status: status as BookStatus,
    });

    res.json(book);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /books/{id}:
 *   delete:
 *     summary: Eliminar un libro
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Libro eliminado
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Libro no encontrado
 */
export async function deleteBookHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const idParam = req.params.id;
    const id = Number(idParam);

    await bookService.deleteBook(id);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
