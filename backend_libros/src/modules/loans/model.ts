export type ReservationStatus = 'ACTIVE' | 'CANCELLED';

export interface Reservation {
  id: number;
  userId: number;
  bookId: number;
  status: ReservationStatus;
  createdAt: Date;
  cancelledAt: Date | null;
}

export interface ReservationWithBook extends Reservation {
  bookTitle: string;
  bookAuthor: string;
}

export type LoanStatus = 'ACTIVE' | 'RETURNED';

export interface Loan {
  id: number;
  userId: number;
  bookId: number;
  status: LoanStatus;
  loanedAt: Date;
  dueAt: Date | null;
  returnedAt: Date | null;
}

export interface LoanWithBook extends Loan {
  bookTitle: string;
  bookAuthor: string;
}

export interface ActiveCounts {
  activeReservations: number;
  activeLoans: number;
}
