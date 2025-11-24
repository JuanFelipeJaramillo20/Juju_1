import {
  Book,
  BookListFilters,
  BookStatus,
  PaginatedBooks,
  BookSortBy,
  SortDirection,
} from './model';
import * as bookRepository from './repository';
import { logInfo } from '../../logger';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export interface CreateBookInput {
  title: string;
  author: string;
  publishedYear: number;
  status?: BookStatus;
}

export interface UpdateBookInput {
  title: string;
  author: string;
  publishedYear: number;
  status: BookStatus;
}

export async function createBook(input: CreateBookInput): Promise<Book> {
  const title = input.title.trim();
  const author = input.author.trim();
  const year = input.publishedYear;

  if (!title) {
    throw createError('El título es obligatorio', 400);
  }

  if (!author) {
    throw createError('El autor es obligatorio', 400);
  }

  const currentYear = new Date().getFullYear();
  if (Number.isNaN(year) || year < 0 || year > currentYear + 1) {
    throw createError('Año de publicación inválido', 400);
  }

  const status: BookStatus = input.status ?? 'AVAILABLE';

  const book = await bookRepository.createBook({
    title,
    author,
    publishedYear: year,
    status,
  });

  logInfo('book_created', {
    bookId: book.id,
    title: book.title,
    author: book.author,
    publishedYear: book.publishedYear,
    status: book.status,
  });

  return book;
}

export async function updateBook(
  id: number,
  input: UpdateBookInput,
): Promise<Book> {
  if (!id || Number.isNaN(id)) {
    throw createError('Id de libro inválido', 400);
  }

  const title = input.title.trim();
  const author = input.author.trim();
  const year = input.publishedYear;

  if (!title) {
    throw createError('El título es obligatorio', 400);
  }

  if (!author) {
    throw createError('El autor es obligatorio', 400);
  }

  const currentYear = new Date().getFullYear();
  if (Number.isNaN(year) || year < 0 || year > currentYear + 1) {
    throw createError('Año de publicación inválido', 400);
  }

  const status = input.status;

  const updated = await bookRepository.updateBook(id, {
    title,
    author,
    publishedYear: year,
    status,
  });

  if (!updated) {
    throw createError('Libro no encontrado', 404);
  }

  logInfo('book_updated', {
    bookId: updated.id,
    title: updated.title,
    author: updated.author,
    publishedYear: updated.publishedYear,
    status: updated.status,
  });

  return updated;
}

export async function deleteBook(id: number): Promise<void> {
  if (!id || Number.isNaN(id)) {
    throw createError('Id de libro inválido', 400);
  }

  const deleted = await bookRepository.deleteBook(id);
  if (!deleted) {
    throw createError('Libro no encontrado', 404);
  }

  logInfo('book_deleted', { bookId: id });
}

export async function getBookById(id: number): Promise<Book> {
  if (!id || Number.isNaN(id)) {
    throw createError('Id de libro inválido', 400);
  }

  const book = await bookRepository.findBookById(id);
  if (!book) {
    throw createError('Libro no encontrado', 404);
  }

  return book;
}

export async function listBooks(params: {
  q?: string;
  author?: string;
  status?: BookStatus;
  page?: number;
  limit?: number;
  sortBy?: BookSortBy;
  sortDir?: SortDirection;
}): Promise<PaginatedBooks> {
  const page = params.page && params.page > 0 ? params.page : 1;
  const limit = params.limit && params.limit > 0 && params.limit <= 100 ? params.limit : 10;
  const sortBy: BookSortBy = params.sortBy ?? 'createdAt';
  const sortDir: SortDirection = params.sortDir ?? 'desc';

  const filters: BookListFilters = {
    q: params.q,
    author: params.author,
    status: params.status,
    page,
    limit,
    sortBy,
    sortDir,
  };

  return bookRepository.findBooks(filters);
}
