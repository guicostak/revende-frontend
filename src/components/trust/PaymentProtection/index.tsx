import { cn } from '@/common/utils';
import { Eyebrow, Heading, Icon, type IconName } from '@/components/ui';

/**
 * Como o pagamento é protegido. É o único argumento de segurança que a interface
 * usa: ver `docs/negocio/protecao-do-pagamento.md` antes de mudar uma palavra.
 */
const PROTECTION_POINTS: { icon: IconName; title: string; description: string }[] = [
  {
    icon: 'lock',
    title: 'Pagamento retido até a entrega',
    description: 'O valor pago fica retido até o ingresso ser entregue ao comprador.',
  },
  {
    icon: 'shield-check',
    title: 'Dinheiro de volta se a entrega falhar',
    description: 'Se o ingresso não for entregue, o comprador recebe o valor de volta.',
  },
  {
    icon: 'banknote',
    title: 'Quem vende recebe com a entrega confirmada',
    description: 'O valor é liberado para o vendedor depois que a entrega é confirmada.',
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
      <p className="flex items-center gap-2 text-sm text-muted">
        <Icon name="shield-check" size="sm" className="text-brand-700" />
        Pagamento retido até a entrega do ingresso.
      </p>
    );
  }

  const band = variant === 'band';

  return (
    <div>
      <Eyebrow>Compra protegida</Eyebrow>
      <Heading as="h2" className="mt-1">
        Como a Revende protege a compra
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
