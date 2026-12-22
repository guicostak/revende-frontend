'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ROUTES } from '@/common/constants';
import { useAuth } from '@/context/AuthContext';

/**
 * Protege páginas que exigem sessão. Sem usuário, manda para o login com a página
 * atual como destino — depois de entrar, a pessoa volta para onde queria ir, e não
 * para a home. Se a sessão acabou porque ela clicou em "Sair", vai para a home: mandar
 * para o login quem acabou de sair seria pedir que entre de novo.
 *
 * Retorna o estado de auth para a página decidir o que renderizar enquanto
 * `checking` for true.
 */
export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, signedOutByUser } = useAuth();

  useEffect(() => {
    if (loading || user) return;
    router.replace(signedOutByUser ? ROUTES.home : ROUTES.loginTo(pathname));
  }, [loading, user, signedOutByUser, router, pathname]);

  return { user, checking: loading || !user };
}
