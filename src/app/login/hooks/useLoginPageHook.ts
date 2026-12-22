'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { LOGIN_DESTINATION_PARAM, ROUTES } from '@/common/constants';
import { safeRedirectPath } from '@/common/utils';
import { useAuth } from '@/context/AuthContext';

/**
 * Para onde ir depois de entrar: a página protegida que mandou para cá (`?destino=`),
 * ou a home. Quem já está logado e abre `/login` segue direto para lá — mostrar o
 * formulário a quem já entrou faz parecer que a sessão caiu.
 */
export function useLoginPageHook() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const destination = safeRedirectPath(useSearchParams().get(LOGIN_DESTINATION_PARAM)) ?? ROUTES.home;

  useEffect(() => {
    if (!loading && user) router.replace(destination);
  }, [loading, user, destination, router]);

  const handleSuccess = useCallback(() => router.replace(destination), [router, destination]);
  const handleSwitchToRegister = useCallback(() => router.push(ROUTES.register), [router]);

  return { checking: loading || Boolean(user), handleSuccess, handleSwitchToRegister };
}
