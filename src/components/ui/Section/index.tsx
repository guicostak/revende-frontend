import { cn } from '@/common/utils';
import { Container } from '@/components/ui/Container';

export type SectionTone = 'default' | 'tint' | 'muted' | 'inverse';
export type SectionSpacing = 'sm' | 'md' | 'lg';

const TONE_CLASSES: Record<SectionTone, string> = {
  default: 'bg-surface',
  // Faixa editorial (abertura, proteção): o fundo quente da página.
  tint: 'bg-surface-tint',
  // Bloco de apoio dentro de conteúdo, não faixa de página.
  muted: 'bg-surface-muted',
  // Faixa escura do topo da página do evento. O texto dentro usa `tone="onBrand"`.
  inverse: 'bg-ink text-on-brand',
};

const SPACING_CLASSES: Record<SectionSpacing, string> = {
  sm: 'py-4',
  md: 'py-8 md:py-12',
  lg: 'py-12 md:py-16',
};

interface SectionProps {
  tone?: SectionTone;
  spacing?: SectionSpacing;
  /** `section` quando tem título próprio; `div` quando é só uma faixa visual. */
  as?: 'section' | 'div' | 'aside';
  /** Rótulo da região — o `id` do título que a nomeia. */
  labelledBy?: string;
  /** Classes do miolo (o `Container`), para grade e espaçamento interno. */
  className?: string;
  children: React.ReactNode;
}

/**
 * Faixa de página, de ponta a ponta, com o conteúdo alinhado ao `Container`.
 *
 * É a unidade de composição da página: o ritmo vem da alternância de faixas
 * (`default` / `muted`), não de cartões sobre fundo cinza. Cartão fica para o
 * que é clicável — o anúncio. Ver `docs/design/direcao-visual.md`.
 */
export function Section({
  tone = 'default',
  spacing = 'md',
  as: Tag = 'section',
  labelledBy,
  className,
  children,
}: SectionProps) {
  return (
    <Tag aria-labelledby={labelledBy} className={cn(TONE_CLASSES[tone], SPACING_CLASSES[spacing])}>
      <Container className={className}>{children}</Container>
    </Tag>
  );
}
