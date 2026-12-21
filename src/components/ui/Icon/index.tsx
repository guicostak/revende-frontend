import { cn } from '@/common/utils';

/**
 * Desenho de cada ícone, em traço, num quadro de 24×24. Um conjunto só, com a
 * mesma espessura: ver `docs/design/imagens-e-icones.md`.
 *
 * SVG inline e não biblioteca: são poucos ícones, e cada um custa algumas
 * dezenas de bytes em vez de um pacote no JS compartilhado.
 */
const PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5 21 21" />
    </>
  ),
  'map-pin': (
    <>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  check: <path d="m5 12 5 5 9-10" />,
} as const;

export type IconName = keyof typeof PATHS;
export type IconSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<IconSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

interface IconProps {
  name: IconName;
  /** `sm` inline no texto, `md` em botão, `lg` em navegação. */
  size?: IconSize;
  className?: string;
}

/**
 * Ícone decorativo: herda a cor do texto (`currentColor`) e fica fora da árvore
 * de acessibilidade. Botão só de ícone leva `aria-label` no próprio botão.
 */
export function Icon({ name, size = 'md', className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', SIZE_CLASSES[size], className)}
    >
      {PATHS[name]}
    </svg>
  );
}
