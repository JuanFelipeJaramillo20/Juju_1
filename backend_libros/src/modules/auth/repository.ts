import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { User } from './model';

interface UserRow extends QueryResultRow {
  id: number;
  email: string;
  password_hash: string;
  created_at: Date;
}

function mapUserRow(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const result: QueryResult<UserRow> = await query<UserRow>(
    `
    SELECT *
    FROM users
    WHERE email = $1
    LIMIT 1
    `,
    [email],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapUserRow(result.rows[0]);
}

export async function findUserById(id: number): Promise<User | null> {
  const result: QueryResult<UserRow> = await query<UserRow>(
    `
    SELECT *
    FROM users
    WHERE id = $1
    LIMIT 1
    `,
    [id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapUserRow(result.rows[0]);
}

export async function createUser(email: string, passwordHash: string): Promise<User> {
  const result: QueryResult<UserRow> = await query<UserRow>(
    `
    INSERT INTO users (email, password_hash, created_at)
    VALUES ($1, $2, NOW())
    RETURNING *
    `,
    [email, passwordHash],
  );

  return mapUserRow(result.rows[0]);
}
