'use client';

import { useRouter } from 'next/navigation';
import { ROUTES } from '@/common/constants';
import { LoginForm } from '@/components/auth';
import { PaymentProtection } from '@/components/trust';
import { FormCard } from '@/components/ui';

/**
 * Reserva do modal de login: o caminho normal é o "Entrar" do header, que abre o modal
 * sobre a página. Esta rota atende link direto e a página protegida que manda para cá.
 */
export default function LoginPage() {
  const router = useRouter();

  return (
    <FormCard
      title="Entrar"
      description="Bem-vindo de volta à Revende."
      notice={<PaymentProtection variant="notice" />}
      aside={<PaymentProtection />}
    >
      <LoginForm onSuccess={() => router.push(ROUTES.home)} onSwitchToRegister={() => router.push(ROUTES.register)} />
    </FormCard>
  );
}
