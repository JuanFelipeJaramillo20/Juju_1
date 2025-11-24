import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { JSX, ReactNode } from 'react';
import type { PublicUser } from '../types/api';
import * as api from '../api/client';

interface AuthState {
  user: PublicUser | null;
  accessToken: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(
    () => localStorage.getItem('accessToken'),
  );
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadCurrentUser(): Promise<void> {
      if (!accessToken) {
        setLoading(false);
        return;
      }
      try {
        const me = await api.getMe();
        setUser(me);
      } catch {
        localStorage.removeItem('accessToken');
        setAccessToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    void loadCurrentUser();
  }, [accessToken]);

  async function handleLogin(email: string, password: string): Promise<void> {
    const result = await api.login(email, password);
    localStorage.setItem('accessToken', result.tokens.accessToken);
    setAccessToken(result.tokens.accessToken);
    setUser(result.user);
  }

  async function handleRegister(email: string, password: string): Promise<void> {
    const result = await api.register(email, password);
    localStorage.setItem('accessToken', result.tokens.accessToken);
    setAccessToken(result.tokens.accessToken);
    setUser(result.user);
  }

  function handleLogout(): void {
    localStorage.removeItem('accessToken');
    setAccessToken(null);
    setUser(null);
  }

  const value: AuthState = {
    user,
    accessToken,
    loading,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
