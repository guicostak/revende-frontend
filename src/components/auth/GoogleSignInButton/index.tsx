import Image from 'next/image';
import { Badge, Button } from '@/components/ui';

/**
 * Entrar com Google. Ainda sem fluxo: o backend não tem OAuth. Fica visível e
 * desabilitado, com "Em breve" — botão que parece funcionar e não faz nada é pior
 * que botão nenhum.
 */
export function GoogleSignInButton() {
  return (
    <Button type="button" variant="neutral" fullWidth size="lg" disabled>
      <Image src="/img/brands/google.svg" alt="" width={20} height={20} />
      Continuar com Google
      <Badge tone="neutral">Em breve</Badge>
    </Button>
  );
}
