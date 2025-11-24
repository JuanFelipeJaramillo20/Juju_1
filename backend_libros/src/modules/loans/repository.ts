import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import {
  Reservation,
  ReservationStatus,
  ReservationWithBook,
  Loan,
  LoanStatus,
  LoanWithBook,
  ActiveCounts,
} from './model';

interface ReservationRow extends QueryResultRow {
  id: number;
  user_id: number;
  book_id: number;
  status: string;
  created_at: Date;
  cancelled_at: Date | null;
}

interface ReservationWithBookRow extends ReservationRow {
  book_title: string;
  book_author: string;
}

interface LoanRow extends QueryResultRow {
  id: number;
  user_id: number;
  book_id: number;
  status: string;
  loaned_at: Date;
  due_at: Date | null;
  returned_at: Date | null;
}

interface LoanWithBookRow extends LoanRow {
  book_title: string;
  book_author: string;
}

interface CountRow extends QueryResultRow {
  active_reservations: string;
  active_loans: string;
}

function mapReservationRow(row: ReservationRow): Reservation {
  return {
    id: row.id,
    userId: row.user_id,
    bookId: row.book_id,
    status: row.status as ReservationStatus,
    createdAt: row.created_at,
    cancelledAt: row.cancelled_at,
  };
}

function mapReservationWithBookRow(row: ReservationWithBookRow): ReservationWithBook {
  return {
    ...mapReservationRow(row),
    bookTitle: row.book_title,
    bookAuthor: row.book_author,
  };
}

function mapLoanRow(row: LoanRow): Loan {
  return {
    id: row.id,
    userId: row.user_id,
    bookId: row.book_id,
    status: row.status as LoanStatus,
    loanedAt: row.loaned_at,
    dueAt: row.due_at,
    returnedAt: row.returned_at,
  };
}

function mapLoanWithBookRow(row: LoanWithBookRow): LoanWithBook {
  return {
    ...mapLoanRow(row),
    bookTitle: row.book_title,
    bookAuthor: row.book_author,
  };
}

export async function createReservation(userId: number, bookId: number): Promise<Reservation> {
  const result: QueryResult<ReservationRow> = await query<ReservationRow>(
    `
    INSERT INTO book_reservations (user_id, book_id, status, created_at)
    VALUES ($1, $2, 'ACTIVE', NOW())
    RETURNING *
    `,
    [userId, bookId],
  );

  return mapReservationRow(result.rows[0]);
}

export async function getReservationsByUser(userId: number): Promise<ReservationWithBook[]> {
  const result: QueryResult<ReservationWithBookRow> = await query<ReservationWithBookRow>(
    `
    SELECT r.*, b.title AS book_title, b.author AS book_author
    FROM book_reservations r
    JOIN books b ON b.id = r.book_id
    WHERE r.user_id = $1
    ORDER BY r.created_at DESC
    `,
    [userId],
  );

  return result.rows.map(mapReservationWithBookRow);
}

export async function cancelReservation(
  reservationId: number,
  userId: number,
): Promise<Reservation | null> {
  const result: QueryResult<ReservationRow> = await query<ReservationRow>(
    `
    UPDATE book_reservations
    SET status = 'CANCELLED',
        cancelled_at = NOW()
    WHERE id = $1
      AND user_id = $2
      AND status = 'ACTIVE'
    RETURNING *
    `,
    [reservationId, userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapReservationRow(result.rows[0]);
}

export async function createLoan(userId: number, bookId: number): Promise<Loan> {
  const result: QueryResult<LoanRow> = await query<LoanRow>(
    `
    INSERT INTO book_loans (user_id, book_id, status, loaned_at)
    VALUES ($1, $2, 'ACTIVE', NOW())
    RETURNING *
    `,
    [userId, bookId],
  );

  return mapLoanRow(result.rows[0]);
}

export async function getLoansByUser(userId: number): Promise<LoanWithBook[]> {
  const result: QueryResult<LoanWithBookRow> = await query<LoanWithBookRow>(
    `
    SELECT l.*, b.title AS book_title, b.author AS book_author
    FROM book_loans l
    JOIN books b ON b.id = l.book_id
    WHERE l.user_id = $1
    ORDER BY l.loaned_at DESC
    `,
    [userId],
  );

  return result.rows.map(mapLoanWithBookRow);
}

export async function returnLoan(loanId: number, userId: number): Promise<Loan | null> {
  const result: QueryResult<LoanRow> = await query<LoanRow>(
    `
    UPDATE book_loans
    SET status = 'RETURNED',
        returned_at = NOW()
    WHERE id = $1
      AND user_id = $2
      AND status = 'ACTIVE'
    RETURNING *
    `,
    [loanId, userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapLoanRow(result.rows[0]);
}

export async function getActiveCountsForBook(bookId: number): Promise<ActiveCounts> {
  const result: QueryResult<CountRow> = await query<CountRow>(
    `
    SELECT
      (SELECT COUNT(*)::text
       FROM book_reservations
       WHERE book_id = $1 AND status = 'ACTIVE') AS active_reservations,
      (SELECT COUNT(*)::text
       FROM book_loans
       WHERE book_id = $1 AND status = 'ACTIVE') AS active_loans
    `,
    [bookId],
  );

  const row = result.rows[0];

  const activeReservations = Number(row?.active_reservations ?? '0');
  const activeLoans = Number(row?.active_loans ?? '0');

  return {
    activeReservations,
    activeLoans,
  };
}
