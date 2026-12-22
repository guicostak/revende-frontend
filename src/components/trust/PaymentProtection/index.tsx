import { cn } from '@/common/utils';
import { Eyebrow, Heading, Icon, type IconName } from '@/components/ui';

/**
 * Como o pagamento é protegido. É o único argumento de segurança que a interface
 * usa: ver `docs/negocio/protecao-do-pagamento.md` antes de mudar uma palavra.
 */
const PROTECTION_POINTS: { icon: IconName; title: string; description: string }[] = [
  {
    icon: 'lock',
    title: 'Você paga, o valor fica retido',
    description: 'O dinheiro fica retido até o ingresso ser entregue a você.',
  },
  {
    icon: 'shield-check',
    title: 'Ingresso não chegou? O dinheiro volta',
    description: 'Se o ingresso não for entregue, você recebe o valor de volta.',
  },
  {
    icon: 'banknote',
    title: 'Quem vende recebe por último',
    description: 'O valor só é liberado para quem vendeu depois que a entrega é confirmada.',
  },
];

export type PaymentProtectionVariant = 'panel' | 'band' | 'notice';

interface PaymentProtectionProps {
  /**
   * `panel`: título e os três pontos empilhados, para a coluna ao lado de um formulário.
   * `band`: os três pontos lado a lado a partir do tablet, para uma faixa de página.
   * `notice`: uma linha, para o celular, onde o painel empurraria o formulário.
   */
  variant?: PaymentProtectionVariant;
}

/**
 * Explica, sem promessa além do que o produto faz, como a compra é protegida.
 * Aberto, sem cartão: é argumento para ler, não algo para clicar.
 */
export function PaymentProtection({ variant = 'panel' }: PaymentProtectionProps) {
  if (variant === 'notice') {
    return (
      // Selo curto, na cor da marca: o detalhe (valor retido até a entrega) fica no painel.
      // `brand-600` e não `brand-500`: texto pequeno precisa de 4.5:1 sobre branco.
      <p className="flex items-center gap-2 text-sm font-semibold text-brand-600">
        <Icon name="shield-check" size="sm" />
        Compre e revenda com segurança
      </p>
    );
  }

  const band = variant === 'band';

  return (
    <div>
      <Eyebrow>Compra protegida</Eyebrow>
      <Heading as="h2" className="mt-1">
        Compre de um desconhecido sem pagar direto a ele
      </Heading>
      <ul className={cn('mt-6 grid gap-6', band && 'md:grid-cols-3 md:gap-8')}>
        {PROTECTION_POINTS.map((point) => (
          <li key={point.title} className="flex gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-selected text-brand-700">
              <Icon name={point.icon} />
            </span>
            <div>
              <Heading as="h3">{point.title}</Heading>
              <p className="mt-1 text-sm text-muted">{point.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
