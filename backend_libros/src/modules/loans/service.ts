import {
  Reservation,
  ReservationWithBook,
  Loan,
  LoanWithBook,
} from './model';
import * as loanRepository from './repository';
import * as bookRepository from '../book/repository';
import { BookStatus } from '../book/model';
import { logInfo, logWarn } from '../../logger';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

async function updateBookStatusBasedOnActivity(bookId: number): Promise<void> {
  const counts = await loanRepository.getActiveCountsForBook(bookId);
  const hasActive = counts.activeReservations + counts.activeLoans > 0;
  const newStatus: BookStatus = hasActive ? 'RESERVED' : 'AVAILABLE';
  await bookRepository.updateBookStatus(bookId, newStatus);
}

export async function createReservationForBook(
  userId: number,
  bookId: number,
): Promise<Reservation> {
  if (!bookId || Number.isNaN(bookId)) {
    throw createError('Id de libro inválido', 400);
  }

  const book = await bookRepository.findBookById(bookId);
  if (!book) {
    throw createError('Libro no encontrado', 404);
  }

  if (book.status !== 'AVAILABLE') {
    logWarn('reservation_book_not_available', { userId, bookId });
    throw createError('El libro no está disponible para reserva', 400);
  }

  const reservation = await loanRepository.createReservation(userId, bookId);
  await bookRepository.updateBookStatus(bookId, 'RESERVED');

  logInfo('reservation_created', {
    userId,
    bookId,
    reservationId: reservation.id,
  });

  return reservation;
}

export async function listMyReservations(userId: number): Promise<ReservationWithBook[]> {
  return loanRepository.getReservationsByUser(userId);
}

export async function cancelReservation(
  userId: number,
  reservationId: number,
): Promise<void> {
  if (!reservationId || Number.isNaN(reservationId)) {
    throw createError('Id de reserva inválido', 400);
  }

  const reservation = await loanRepository.cancelReservation(reservationId, userId);
  if (!reservation) {
    throw createError('Reserva no encontrada o ya cancelada', 404);
  }

  await updateBookStatusBasedOnActivity(reservation.bookId);

  logInfo('reservation_cancelled', {
    userId,
    reservationId,
    bookId: reservation.bookId,
  });
}

export async function createLoanForBook(
  userId: number,
  bookId: number,
): Promise<Loan> {
  if (!bookId || Number.isNaN(bookId)) {
    throw createError('Id de libro inválido', 400);
  }

  const book = await bookRepository.findBookById(bookId);
  if (!book) {
    throw createError('Libro no encontrado', 404);
  }

  if (book.status !== 'AVAILABLE') {
    logWarn('loan_book_not_available', { userId, bookId });
    throw createError('El libro no está disponible para préstamo', 400);
  }

  const loan = await loanRepository.createLoan(userId, bookId);
  await bookRepository.updateBookStatus(bookId, 'RESERVED');

  logInfo('loan_created', {
    userId,
    bookId,
    loanId: loan.id,
  });

  return loan;
}

export async function listMyLoans(userId: number): Promise<LoanWithBook[]> {
  return loanRepository.getLoansByUser(userId);
}

export async function returnLoan(
  userId: number,
  loanId: number,
): Promise<void> {
  if (!loanId || Number.isNaN(loanId)) {
    throw createError('Id de préstamo inválido', 400);
  }

  const loan = await loanRepository.returnLoan(loanId, userId);
  if (!loan) {
    throw createError('Préstamo no encontrado o ya devuelto', 404);
  }

  await updateBookStatusBasedOnActivity(loan.bookId);

  logInfo('loan_returned', {
    userId,
    loanId,
    bookId: loan.bookId,
  });
}
