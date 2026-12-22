import Link from 'next/link';
import { cn } from '@/common/utils';

export type TextLinkTone = 'brand' | 'muted' | 'inverse';

const TONE_CLASSES: Record<TextLinkTone, string> = {
  brand: 'font-semibold text-brand-700 hover:text-brand-800',
  muted: 'font-semibold hover:text-brand-700',
  // Sobre fundo `ink` (rodapé): peso normal, como nas listas de links dos sites do setor.
  inverse: 'text-on-ink-muted hover:text-on-brand hover:underline',
};

type TextLinkProps = {
  /**
   * `brand` é o link no meio de uma frase ("Criar conta"). `muted` herda a cor
   * do texto ao redor e só ganha a marca no hover — trilha de navegação. `inverse` é o
   * link sobre fundo escuro (rodapé).
   */
  tone?: TextLinkTone;
  className?: string;
  children: React.ReactNode;
} & (
  | { href: string; onClick?: never }
  /** Sem `href`: ação com cara de link que não navega (trocar o conteúdo de um modal). */
  | { href?: never; onClick: () => void }
);

/** Link de texto. Para ação com cara de botão, use `ButtonLink`. */
export function TextLink({ href, onClick, tone = 'brand', className, children }: TextLinkProps) {
  const classes = cn('transition-colors duration-fast', TONE_CLASSES[tone], className);

  if (href === undefined) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {children}
      </button>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
