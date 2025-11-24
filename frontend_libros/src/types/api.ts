export type BookStatus = 'AVAILABLE' | 'RESERVED';

export interface Book {
  id: number;
  title: string;
  author: string;
  publishedYear: number;
  status: BookStatus;
  createdAt: string;
  updatedAt: string | null;
}

export interface PaginatedBooks {
  items: Book[];
  page: number;
  limit: number;
  total: number;
}

export interface PublicUser {
  id: number;
  email: string;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
}

export interface AuthResult {
  user: PublicUser;
  tokens: AuthTokens;
}

export type ReservationStatus = 'ACTIVE' | 'CANCELLED';

export interface ReservationWithBook {
  id: number;
  userId: number;
  bookId: number;
  status: ReservationStatus;
  createdAt: string;
  cancelledAt: string | null;
  bookTitle: string;
  bookAuthor: string;
}

export type LoanStatus = 'ACTIVE' | 'RETURNED';

export interface LoanWithBook {
  id: number;
  userId: number;
  bookId: number;
  status: LoanStatus;
  loanedAt: string;
  dueAt: string | null;
  returnedAt: string | null;
  bookTitle: string;
  bookAuthor: string;
}
