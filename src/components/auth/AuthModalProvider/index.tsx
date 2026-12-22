'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ACCOUNT_MENU_TRIGGER_ID } from '@/common/constants';
import { AuthModal, type AuthView } from '../AuthModal';

interface OpenOptions {
  /** Para onde ir depois de entrar (ex.: `/anunciar` no "Quero vender"). Sem isso, fica na página. */
  redirectTo?: string;
}

interface AuthModalContextValue {
  openAuthModal: (view: AuthView, options?: OpenOptions) => void;
}

const AuthModalContext = createContext<AuthModalContextValue | undefined>(undefined);

/** Dono do modal de entrar/criar conta: qualquer componente abre com `useAuthModal()`. */
export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [view, setView] = useState<AuthView | null>(null);
  const [redirectTo, setRedirectTo] = useState<string | undefined>();

  const openAuthModal = useCallback((next: AuthView, options?: OpenOptions) => {
    setRedirectTo(options?.redirectTo);
    setView(next);
  }, []);

  const close = useCallback(() => setView(null), []);

  const handleSuccess = useCallback(() => {
    setView(null);
    if (redirectTo) {
      router.push(redirectTo);
      return;
    }
    // O modal devolveria o foco ao "Entrar", que sumiu do header com a sessão: o foco
    // cairia no fim da página. Vai para o menu da conta, que tomou o lugar dele.
    requestAnimationFrame(() => document.getElementById(ACCOUNT_MENU_TRIGGER_ID)?.focus());
  }, [redirectTo, router]);

  const value = useMemo(() => ({ openAuthModal }), [openAuthModal]);

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      <AuthModal view={view} onViewChange={setView} onClose={close} onSuccess={handleSuccess} />
    </AuthModalContext.Provider>
  );
}

/** Abre o modal de entrar/criar conta. Precisa estar dentro de `AuthModalProvider`. */
export function useAuthModal(): AuthModalContextValue {
  const context = useContext(AuthModalContext);
  if (!context) throw new Error('useAuthModal precisa de <AuthModalProvider>');
  return context;
}
