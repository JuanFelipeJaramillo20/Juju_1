import { Navigate } from 'react-router-dom';
import type{ JSX, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface Props {
  children: ReactNode;
}

export function ProtectedRoute({ children }: Props): JSX.Element {
  const { accessToken, loading } = useAuth();

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
