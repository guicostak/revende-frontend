'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '@/config';
import { session } from '@/services/session';
import type { AuthResponse, AuthUser } from '@/types';

interface AuthContextValue {
  user: AuthUser | null;
  /** True enquanto a sessão é lida do storage (primeiro render). */
  loading: boolean;
  isAuthenticated: boolean;
  setSession: (auth: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // O storage só existe no browser, então a sessão é restaurada após hidratar.
  useEffect(() => {
    setUser(session.user());
    setLoading(false);

    // A sessão também muda fora daqui: o httpClient renova ou encerra sozinho, e
    // outra aba pode entrar ou sair. Sem escutar, o header mostraria alguém logado
    // com uma sessão que já não vale.
    const unsubscribe = session.subscribe(setUser);
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEYS.user) setUser(session.user());
    };
    window.addEventListener('storage', onStorage);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setSession = useCallback((auth: AuthResponse) => {
    session.save(auth);
  }, []);

  const logout = useCallback(() => {
    session.clear();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, isAuthenticated: Boolean(user), setSession, logout }),
    [user, loading, setSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
