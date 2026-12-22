import { discountPercent, formatBRL } from '@/common/utils';
import { cn } from '@/common/utils';

type PriceSize = 'md' | 'lg';
type PriceTone = 'default' | 'inverse';

// `inverse` é para fundo escuro (banner sobre foto). O selo de desconto vira sólido: o verde
// a 10% some sobre foto, e o branco sobre `success` passa de 4.5:1.
const TONE_CLASSES: Record<PriceTone, { original: string; current: string; discount: string }> = {
  default: { original: 'text-muted', current: 'text-ink', discount: 'bg-success/10 text-success' },
  inverse: { original: 'text-on-brand/75', current: 'text-on-brand', discount: 'bg-success text-on-brand' },
};

const CURRENT_CLASSES: Record<PriceSize, string> = {
  md: 'text-xl',
  lg: 'text-3xl',
};

interface PriceProps {
  price: number;
  originalPrice: number;
  size?: PriceSize;
  tone?: PriceTone;
  className?: string;
}

/**
 * Bloco de preço da Revende.
 *
 * A ordem — original riscado em cima, preço atual embaixo — é a convenção que o
 * comprador brasileiro já lê (Mercado Livre, OLX): o olho desce e a última coisa
 * que fica é o que se paga. Ver `docs/negocio/transparencia-de-preco.md`.
 *
 * Quando existir taxa de serviço, ela entra logo abaixo do preço atual, nunca só
 * no checkout.
 */
export function Price({ price, originalPrice, size = 'md', tone = 'default', className }: PriceProps) {
  const discount = discountPercent(originalPrice, price);
  const colors = TONE_CLASSES[tone];

  return (
    <div className={cn('flex flex-col', className)}>
      {discount > 0 && (
        <span className={cn('text-xs line-through', colors.original)}>{formatBRL(originalPrice)}</span>
      )}

      <span className="flex items-center gap-2">
        <span className={cn('font-heading font-extrabold leading-none', colors.current, CURRENT_CLASSES[size])}>
          {formatBRL(price)}
        </span>
        {discount > 0 && (
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-bold', colors.discount)}>
            {discount}% OFF
          </span>
        )}
      </span>
    </div>
  );
}
