import Link from 'next/link';
import { cn } from '@/common/utils';

export type TextLinkTone = 'brand' | 'muted';

const TONE_CLASSES: Record<TextLinkTone, string> = {
  brand: 'text-brand-700 hover:text-brand-800',
  muted: 'hover:text-brand-700',
};

interface TextLinkProps {
  href: string;
  /**
   * `brand` é o link no meio de uma frase ("Criar conta"). `muted` herda a cor
   * do texto ao redor e só ganha a marca no hover — trilha de navegação, rodapé.
   */
  tone?: TextLinkTone;
  className?: string;
  children: React.ReactNode;
}

/** Link de texto. Para ação com cara de botão, use `ButtonLink`. */
export function TextLink({ href, tone = 'brand', className, children }: TextLinkProps) {
  return (
    <Link
      href={href}
      className={cn('font-semibold transition-colors duration-fast', TONE_CLASSES[tone], className)}
    >
      {children}
    </Link>
  );
}
