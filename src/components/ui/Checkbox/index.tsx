import { useId } from 'react';
import { cn } from '@/common/utils';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  label: string;
}

/**
 * Caixa de marcar com o rótulo clicável. A linha inteira tem 44px de altura: o alvo de
 * toque é o rótulo junto com a caixa, não só o quadrado de 16px.
 */
export function Checkbox({ label, id, className, ...props }: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label htmlFor={inputId} className={cn('inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink', className)}>
      <input id={inputId} type="checkbox" className="h-4 w-4 shrink-0 cursor-pointer accent-brand-500" {...props} />
      {label}
    </label>
  );
}
