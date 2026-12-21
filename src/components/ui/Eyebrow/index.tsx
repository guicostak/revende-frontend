import { cn } from '@/common/utils';

interface EyebrowProps {
  className?: string;
  children: React.ReactNode;
}

/**
 * Rótulo curto acima de um título: a categoria do evento, o nome da seção.
 *
 * Tamanho, peso e espaçamento vêm do papel `--text-eyebrow` do `@theme`. A cor é
 * `brand-700` porque o `brand-500` sobre branco fica abaixo de 4.5:1 em texto
 * de 12px.
 */
export function Eyebrow({ className, children }: EyebrowProps) {
  return <span className={cn('text-eyebrow uppercase text-brand-700', className)}>{children}</span>;
}
