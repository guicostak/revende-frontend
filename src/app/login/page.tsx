'use client';

import { Suspense } from 'react';
import { LoginForm } from '@/components/auth';
import { PaymentProtection } from '@/components/trust';
import { FormCard, PageLoader } from '@/components/ui';
import { useLoginPageHook } from './hooks/useLoginPageHook';

/**
 * Reserva do modal de login: o caminho normal é o "Entrar" do header, que abre o modal
 * sobre a página. Esta rota atende link direto e a página protegida que manda para cá.
 */
export default function LoginPage() {
  // O destino vem de `useSearchParams`, que exige um boundary de Suspense.
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginPageContent />
    </Suspense>
  );
}

function LoginPageContent() {
  const { checking, handleSuccess, handleSwitchToRegister } = useLoginPageHook();

  if (checking) return <PageLoader />;

  return (
    <FormCard
      title="Entrar"
      description="Bem-vindo de volta à Revende."
      notice={<PaymentProtection variant="notice" />}
      aside={<PaymentProtection />}
    >
      <LoginForm onSuccess={handleSuccess} onSwitchToRegister={handleSwitchToRegister} />
    </FormCard>
  );
}
