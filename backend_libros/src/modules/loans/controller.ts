import { Request, Response, NextFunction } from 'express';
import * as loanService from './service';
import {
  Reservation,
  ReservationWithBook,
  Loan,
  LoanWithBook,
} from './model';

/**
 * @swagger
 * tags:
 *   name: Loans
 *   description: Gestión de reservas y préstamos de libros
 */

/**
 * @swagger
 * /loans/reservations:
 *   post:
 *     summary: Crear una reserva de libro
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bookId
 *             properties:
 *               bookId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Reserva creada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Reservation'
 *       400:
 *         description: Datos inválidos o libro no disponible
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Libro no encontrado
 */
export async function createReservationHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ message: 'No autenticado' });
      return;
    }

    const { bookId } = req.body;
    const parsedBookId = Number(bookId);

    const reservation: Reservation = await loanService.createReservationForBook(
      userId,
      parsedBookId,
    );

    res.status(201).json(reservation);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /loans/reservations/me:
 *   get:
 *     summary: Listar mis reservas de libros
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de reservas del usuario autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ReservationWithBook'
 *       401:
 *         description: No autenticado
 */
export async function listMyReservationsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ message: 'No autenticado' });
      return;
    }

    const reservations: ReservationWithBook[] = await loanService.listMyReservations(userId);

    res.json(reservations);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /loans/reservations/{id}:
 *   delete:
 *     summary: Cancelar una reserva de libro
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Id de la reserva
 *     responses:
 *       204:
 *         description: Reserva cancelada
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Reserva no encontrada o ya cancelada
 */
export async function cancelReservationHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ message: 'No autenticado' });
      return;
    }

    const { id } = req.params;
    const reservationId = Number(id);

    await loanService.cancelReservation(userId, reservationId);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /loans:
 *   post:
 *     summary: Crear un préstamo de libro
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bookId
 *             properties:
 *               bookId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Préstamo creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Loan'
 *       400:
 *         description: Datos inválidos o libro no disponible
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Libro no encontrado
 */
export async function createLoanHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ message: 'No autenticado' });
      return;
    }

    const { bookId } = req.body;
    const parsedBookId = Number(bookId);

    const loan: Loan = await loanService.createLoanForBook(userId, parsedBookId);

    res.status(201).json(loan);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /loans/me:
 *   get:
 *     summary: Listar mis préstamos de libros
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de préstamos del usuario autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/LoanWithBook'
 *       401:
 *         description: No autenticado
 */
export async function listMyLoansHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ message: 'No autenticado' });
      return;
    }

    const loans: LoanWithBook[] = await loanService.listMyLoans(userId);

    res.json(loans);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /loans/{id}/return:
 *   post:
 *     summary: Registrar devolución de un libro prestado
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Id del préstamo
 *     responses:
 *       204:
 *         description: Préstamo devuelto correctamente
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Préstamo no encontrado o ya devuelto
 */
export async function returnLoanHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ message: 'No autenticado' });
      return;
    }

    const { id } = req.params;
    const loanId = Number(id);

    await loanService.returnLoan(userId, loanId);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
