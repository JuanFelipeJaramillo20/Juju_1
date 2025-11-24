import type{
  AuthResult,
  PaginatedBooks,
  Book,
  ReservationWithBook,
  LoanWithBook,
} from '../types/api';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';

function getAccessToken(): string | null {
  return localStorage.getItem('accessToken');
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options.headers) {
    const extra = options.headers as Record<string, string>;
    Object.assign(baseHeaders, extra);
  }

  if (token) {
    baseHeaders['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: baseHeaders,
  });

  if (!response.ok) {
    let message = `Error HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (body.message) {
        message = body.message;
      }
    } catch { /* empty */ }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function login(email: string, password: string): Promise<AuthResult> {
  return apiRequest<AuthResult>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function register(
  email: string,
  password: string,
): Promise<AuthResult> {
  return apiRequest<AuthResult>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getMe(): Promise<AuthResult['user']> {
  return apiRequest<AuthResult['user']>('/auth/me');
}


export async function fetchBooks(params?: {
  q?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedBooks> {
  const searchParams = new URLSearchParams();
  if (params?.q) searchParams.set('q', params.q);
  if (params?.page) searchParams.set('page', String(params.page));
  if (params?.limit) searchParams.set('limit', String(params.limit));

  const query = searchParams.toString();
  const path = query ? `/books?${query}` : '/books';

  return apiRequest<PaginatedBooks>(path);
}

export async function createBook(input: {
  title: string;
  author: string;
  publishedYear: number;
  status?: 'AVAILABLE' | 'RESERVED';
}): Promise<Book> {
  return apiRequest<Book>('/books', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function deleteBook(id: number): Promise<void> {
  return apiRequest<void>(`/books/${id}`, { method: 'DELETE' });
}


export async function fetchMyReservations(): Promise<ReservationWithBook[]> {
  return apiRequest<ReservationWithBook[]>('/loans/reservations/me');
}

export async function createReservation(bookId: number): Promise<void> {
  await apiRequest('/loans/reservations', {
    method: 'POST',
    body: JSON.stringify({ bookId }),
  });
}

export async function cancelReservation(reservationId: number): Promise<void> {
  await apiRequest(`/loans/reservations/${reservationId}`, {
    method: 'DELETE',
  });
}

export async function fetchMyLoans(): Promise<LoanWithBook[]> {
  return apiRequest<LoanWithBook[]>('/loans/me');
}

export async function createLoan(bookId: number): Promise<void> {
  await apiRequest('/loans', {
    method: 'POST',
    body: JSON.stringify({ bookId }),
  });
}

export async function returnLoan(loanId: number): Promise<void> {
  await apiRequest(`/loans/${loanId}/return`, {
    method: 'POST',
  });
}

export async function updateBook(
  id: number,
  input: {
    title: string;
    author: string;
    publishedYear: number;
    status?: 'AVAILABLE' | 'RESERVED';
  },
): Promise<Book> {
  return apiRequest<Book>(`/books/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}