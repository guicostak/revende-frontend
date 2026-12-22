import { cn } from '@/common/utils';
import { Avatar } from '@/components/ui';

interface SellerLineProps {
  name: string;
  /** Foto de quem vende. Sem foto, a inicial do nome no lugar. */
  pictureUrl?: string | null;
  /** `inverse` sobre fundo escuro (banner do carrossel). */
  tone?: 'default' | 'inverse';
  className?: string;
}

/**
 * Quem está vendendo — linha própria em todo lugar onde um anúncio aparece.
 *
 * Num marketplace C2C o vendedor é um desconhecido, e é o que o comprador
 * avalia antes do preço. Por isso não é metadado espremido junto da data:
 * ver `docs/negocio/confianca-do-vendedor.md`. O rosto ao lado do nome faz a
 * pessoa parecer pessoa, não um login — mas não é sinal de confiança: foto
 * qualquer um sobe.
 *
 * A copy é uma só ("Vendido por X") em card e em linha — variar o texto entre
 * duas telas para a mesma informação já era o caso antes deste componente.
 *
 * TODO: quando a API devolver `sellerRating` / `sellerSalesCount`, o sinal de
 * confiança entra aqui, ao lado do nome. Nome sozinho não é sinal.
 */
export function SellerLine({ name, pictureUrl, tone = 'default', className }: SellerLineProps) {
  const inverse = tone === 'inverse';
  return (
    <p className={cn('flex items-center gap-2 text-sm', className)}>
      <Avatar name={name} src={pictureUrl} size="sm" />
      <span className="min-w-0 truncate">
        <span className={inverse ? 'text-on-brand/90' : 'text-muted'}>Vendido por </span>
        <span className={cn('font-semibold', inverse ? 'text-on-brand' : 'text-ink')}>{name}</span>
      </span>
    </p>
  );
}
