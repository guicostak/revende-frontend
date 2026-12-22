'use client';

import { useRouter } from 'next/navigation';
import { ROUTES } from '@/common/constants';
import { RegisterForm } from '@/components/auth';
import { PaymentProtection } from '@/components/trust';
import { FormCard } from '@/components/ui';

/**
 * Reserva do modal de cadastro: o caminho normal é o header, que abre o modal sobre a
 * página. Esta rota atende link direto.
 */
export default function CadastroPage() {
  const router = useRouter();

  return (
    <FormCard
      title="Criar conta"
      description="Crie sua conta para comprar ou anunciar ingressos."
      notice={<PaymentProtection variant="notice" />}
      aside={<PaymentProtection />}
    >
      <RegisterForm onSuccess={() => router.push(ROUTES.home)} onSwitchToLogin={() => router.push(ROUTES.login)} />
    </FormCard>
  );
}
