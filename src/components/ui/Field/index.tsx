'use client';

import { useId, useState } from 'react';
import { cn } from '@/common/utils';
import { Icon } from '@/components/ui/Icon';

// `min-h-11`: 44px, o mesmo alvo de toque do botão.
const CONTROL_CLASSES =
  'min-h-11 w-full rounded-brand border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors duration-fast placeholder:text-muted/70 focus:border-brand-500 disabled:bg-surface-muted disabled:text-muted';

interface FieldShellProps {
  label: string;
  hint?: string;
  error?: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Liga o campo ao texto de ajuda e ao erro: o leitor de tela lê a mensagem junto
 * com o campo, e não só como um alerta solto.
 */
function describedBy(id: string, hint?: string, error?: string): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

function FieldShell({ label, hint, error, htmlFor, className, children }: FieldShellProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && !error && (
        <span id={`${htmlFor}-hint`} className="text-xs text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${htmlFor}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </div>
  );
}

interface TextfieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
}

/** Input de texto com label, hint e mensagem de erro. */
export function Textfield({
  label,
  hint,
  error,
  wrapperClassName,
  className,
  ...props
}: TextfieldProps) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} className={wrapperClassName}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(CONTROL_CLASSES, error && 'border-danger', className)}
        {...props}
      />
    </FieldShell>
  );
}

/**
 * Campo de senha com botão de mostrar/ocultar. Ver a senha digitada evita erro de
 * digitação no celular — e é a causa mais comum de "senha incorreta".
 */
export function PasswordTextfield({
  label,
  hint,
  error,
  wrapperClassName,
  className,
  ...props
}: Omit<TextfieldProps, 'type'>) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} className={wrapperClassName}>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(CONTROL_CLASSES, 'pr-12', error && 'border-danger', className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-controls={id}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-brand text-muted transition-colors duration-fast hover:text-ink"
        >
          <Icon name={visible ? 'eye-off' : 'eye'} />
        </button>
      </div>
    </FieldShell>
  );
}

interface SelectfieldProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
}

export function Selectfield({
  label,
  hint,
  error,
  wrapperClassName,
  className,
  children,
  ...props
}: SelectfieldProps) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} className={wrapperClassName}>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(CONTROL_CLASSES, error && 'border-danger', className)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}

interface TextareafieldProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
}

export function Textareafield({
  label,
  hint,
  error,
  wrapperClassName,
  className,
  rows = 3,
  ...props
}: TextareafieldProps) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} className={wrapperClassName}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(CONTROL_CLASSES, 'resize-y', error && 'border-danger', className)}
        {...props}
      />
    </FieldShell>
  );
}
