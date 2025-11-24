export type BookStatus = 'AVAILABLE' | 'RESERVED';

export interface Book {
  id: number;
  title: string;
  author: string;
  publishedYear: number;
  status: BookStatus;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface PaginatedBooks {
  items: Book[];
  page: number;
  limit: number;
  total: number;
}

export type BookSortBy = 'title' | 'author' | 'publishedYear' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface BookListFilters {
  q?: string;
  author?: string;
  status?: BookStatus;
  page: number;
  limit: number;
  sortBy: BookSortBy;
  sortDir: SortDirection;
}
