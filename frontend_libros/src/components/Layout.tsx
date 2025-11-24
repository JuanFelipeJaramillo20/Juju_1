import { Link } from 'react-router-dom';
import type { JSX, ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';

interface Props {
  children: ReactNode;
}

export function Layout({ children }: Props): JSX.Element {
  const { user, logout } = useAuth();

  return (
    <div>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '0.5rem 1rem',
          borderBottom: '1px solid #ccc',
          marginBottom: '1rem',
        }}
      >
        <nav style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/books">Libros</Link>
          <Link to="/my-loans">Mis préstamos</Link>
          <Link to="/my-reservations">Mis reservas</Link>
        </nav>
        <div>
          {user ? (
            <>
              <span style={{ marginRight: '0.5rem' }}>{user.email}</span>
              <button type="button" onClick={logout}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link to="/login">Iniciar sesión</Link>
          )}
        </div>
      </header>
      <main style={{ padding: '0 1rem' }}>{children}</main>
    </div>
  );
}
