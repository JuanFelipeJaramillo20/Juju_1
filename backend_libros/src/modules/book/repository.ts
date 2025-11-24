import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import {
  Book,
  BookStatus,
  BookListFilters,
  PaginatedBooks,
  BookSortBy,
} from './model';

interface BookRow extends QueryResultRow {
  id: number;
  title: string;
  author: string;
  published_year: number;
  status: string;
  created_at: Date;
  updated_at: Date | null;
}

interface CountRow extends QueryResultRow {
  count: string;
}

function mapBookRow(row: BookRow): Book {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    publishedYear: row.published_year,
    status: row.status as BookStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const sortColumnMap: Record<BookSortBy, string> = {
  title: 'title',
  author: 'author',
  publishedYear: 'published_year',
  createdAt: 'created_at',
};

export async function createBook(params: {
  title: string;
  author: string;
  publishedYear: number;
  status: BookStatus;
}): Promise<Book> {
  const result: QueryResult<BookRow> = await query<BookRow>(
    `
    INSERT INTO books (title, author, published_year, status, created_at, updated_at)
    VALUES ($1, $2, $3, $4, NOW(), NOW())
    RETURNING *
    `,
    [params.title, params.author, params.publishedYear, params.status],
  );

  return mapBookRow(result.rows[0]);
}

export async function updateBook(
  id: number,
  params: {
    title: string;
    author: string;
    publishedYear: number;
    status: BookStatus;
  },
): Promise<Book | null> {
  const result: QueryResult<BookRow> = await query<BookRow>(
    `
    UPDATE books
    SET
      title = $1,
      author = $2,
      published_year = $3,
      status = $4,
      updated_at = NOW()
    WHERE id = $5
    RETURNING *
    `,
    [params.title, params.author, params.publishedYear, params.status, id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapBookRow(result.rows[0]);
}

export async function deleteBook(id: number): Promise<boolean> {
  const result: QueryResult<QueryResultRow> = await query<QueryResultRow>(
    `
    DELETE FROM books
    WHERE id = $1
    `,
    [id],
  );

  return result.rowCount !== null && result.rowCount > 0;
}

export async function findBookById(id: number): Promise<Book | null> {
  const result: QueryResult<BookRow> = await query<BookRow>(
    `
    SELECT *
    FROM books
    WHERE id = $1
    `,
    [id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapBookRow(result.rows[0]);
}

export async function findBooks(
  filters: BookListFilters,
): Promise<PaginatedBooks> {
  const whereClauses: string[] = [];
  const whereParams: unknown[] = [];

  if (filters.q && filters.q.trim().length > 0) {
    whereParams.push(`%${filters.q.trim()}%`);
    const idx = whereParams.length;
    whereClauses.push(`(title ILIKE $${idx} OR author ILIKE $${idx})`);
  }

  if (filters.author && filters.author.trim().length > 0) {
    whereParams.push(`%${filters.author.trim()}%`);
    const idx = whereParams.length;
    whereClauses.push(`author ILIKE $${idx}`);
  }

  if (filters.status) {
    whereParams.push(filters.status);
    const idx = whereParams.length;
    whereClauses.push(`status = $${idx}`);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const countResult: QueryResult<CountRow> = await query<CountRow>(
    `
    SELECT COUNT(*)::text AS count
    FROM books
    ${whereSql}
    `,
    whereParams,
  );

  const total = Number(countResult.rows[0]?.count ?? '0');

  const page = filters.page;
  const limit = filters.limit;
  const offset = (page - 1) * limit;

  const sortColumn = sortColumnMap[filters.sortBy];
  const direction = filters.sortDir === 'desc' ? 'DESC' : 'ASC';

  const selectParams: unknown[] = [...whereParams, limit, offset];

  const result: QueryResult<BookRow> = await query<BookRow>(
    `
    SELECT *
    FROM books
    ${whereSql}
    ORDER BY ${sortColumn} ${direction}
    LIMIT $${selectParams.length - 1}
    OFFSET $${selectParams.length}
    `,
    selectParams,
  );

  const items = result.rows.map(mapBookRow);

  return {
    items,
    page,
    limit,
    total,
  };
}

export async function updateBookStatus(id: number, status: BookStatus): Promise<void> {
  await query<QueryResultRow>(
    `
    UPDATE books
    SET status = $1,
        updated_at = NOW()
    WHERE id = $2
    `,
    [status, id],
  );
}