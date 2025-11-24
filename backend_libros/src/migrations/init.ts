import { query } from '../config/db';

export async function runInitialMigrations(): Promise<void> {
  await query(`
  CREATE TABLE IF NOT EXISTS books (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    published_year INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );
`);

await query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
  );
`);

await query(`
  CREATE TABLE IF NOT EXISTS book_reservations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, CANCELLED
    created_at TIMESTAMP DEFAULT NOW(),
    cancelled_at TIMESTAMP
  );
`);

await query(`
  CREATE TABLE IF NOT EXISTS book_loans (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, RETURNED
    loaned_at TIMESTAMP DEFAULT NOW(),
    due_at TIMESTAMP,
    returned_at TIMESTAMP
  );
`);

await query(`
  CREATE INDEX IF NOT EXISTS idx_book_reservations_user ON book_reservations(user_id);
`);

await query(`
  CREATE INDEX IF NOT EXISTS idx_book_reservations_book ON book_reservations(book_id);
`);

await query(`
  CREATE INDEX IF NOT EXISTS idx_book_loans_user ON book_loans(user_id);
`);

await query(`
  CREATE INDEX IF NOT EXISTS idx_book_loans_book ON book_loans(book_id);
`);

  console.log('[DB] Migraciones iniciales ejecutadas');
}
