import { cn } from '@/common/utils';

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4';
export type HeadingSize = 'display' | 'banner' | 'page' | 'section' | 'card';
export type HeadingTone = 'default' | 'onBrand';

const SIZE_CLASSES: Record<HeadingSize, string> = {
  display: 'text-display',
  banner: 'text-title-banner',
  page: 'text-title-page',
  section: 'text-title-section',
  card: 'text-title-card',
};

const TONE_CLASSES: Record<HeadingTone, string> = {
  default: 'text-ink',
  onBrand: 'text-on-brand',
};

/** Tamanho que cada nível assume quando nada é dito. */
const DEFAULT_SIZE: Record<HeadingTag, HeadingSize> = {
  h1: 'page',
  h2: 'section',
  h3: 'card',
  h4: 'card',
};

interface HeadingProps {
  /** Nível semântico. Escolha pela estrutura do documento, nunca pelo tamanho. */
  as?: HeadingTag;
  /** Só quando o tamanho visual precisa divergir do nível — um `h2` pequeno continua `h2`. */
  size?: HeadingSize;
  tone?: HeadingTone;
  /** Para nomear a região que o título abre (`aria-labelledby`). */
  id?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Título de página, seção ou card.
 *
 * Separa a tag (semântica, lida por leitor de tela e por buscador) do tamanho
 * (visual). Tamanho, entrelinha e peso de cada `size` são papéis tipográficos
 * do `@theme` (`--text-title-*`), e a família vem de `--font-heading`: trocar a
 * escala é editar o `globals.css`, não este arquivo. Ver `docs/design/tipografia.md`.
 *
 * `tone` existe em vez de sobrescrever a cor por `className`: `cn()` apenas
 * concatena, então duas classes de cor de texto deixariam o resultado na mão da
 * ordem do CSS gerado.
 */
export function Heading({ as: Tag = 'h2', size, tone = 'default', id, className, children }: HeadingProps) {
  return (
    <Tag id={id} className={cn('font-heading', SIZE_CLASSES[size ?? DEFAULT_SIZE[Tag]], TONE_CLASSES[tone], className)}>
      {children}
    </Tag>
  );
}
