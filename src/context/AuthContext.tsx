'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '@/config';
import { authService } from '@/services/authService';
import { session } from '@/services/session';
import type { AuthResponse, AuthUser } from '@/types';

interface AuthContextValue {
  user: AuthUser | null;
  /** True enquanto a sessão é lida do storage (primeiro render). */
  loading: boolean;
  isAuthenticated: boolean;
  /** `persistent`: "manter conectado" marcado. */
  setSession: (auth: AuthResponse, persistent?: boolean) => void;
  /** Sai: apaga a sessão daqui e a revoga no servidor. */
  logout: () => void;
  /**
   * A sessão acabou porque a pessoa clicou em "Sair" — e não porque venceu. Página
   * protegida usa para mandar para a home, e não para o login.
   */
  signedOutByUser: boolean;
}

/** Revoga no servidor sem esperar: a pessoa já saiu daqui, e falha de rede não a prende. */
function revokeOnServer(refreshToken: string | null) {
  if (refreshToken) authService.logout(refreshToken).catch(() => {});
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [signedOutByUser, setSignedOutByUser] = useState(false);

  // O storage só existe no browser, então a sessão é restaurada após hidratar.
  useEffect(() => {
    // Sem "manter conectado", fechar o navegador encerra a sessão.
    revokeOnServer(session.discardIfBrowserWasClosed());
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

  const setSession = useCallback((auth: AuthResponse, persistent?: boolean) => {
    setSignedOutByUser(false);
    session.save(auth, persistent);
  }, []);

  const logout = useCallback(() => {
    const refreshToken = session.refreshToken();
    setSignedOutByUser(true);
    session.clear();
    revokeOnServer(refreshToken);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, isAuthenticated: Boolean(user), setSession, logout, signedOutByUser }),
    [user, loading, setSession, logout, signedOutByUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
