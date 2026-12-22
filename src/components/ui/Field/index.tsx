'use client';

import { useId, useState } from 'react';
import { cn } from '@/common/utils';
import { Icon } from '@/components/ui/Icon';
import { type AutocompleteOption, useAutocompleteHook } from './hooks/useAutocompleteHook';

export type { AutocompleteOption };

// `min-h-11`: 44px, o mesmo alvo de toque do botão. A cor da borda fica fora daqui.
// 16px no celular: abaixo disso o Safari do iPhone dá zoom na página ao focar o campo.
const CONTROL_CLASSES =
  'min-h-11 w-full rounded-brand border bg-surface px-4 py-2.5 text-base text-ink md:text-sm outline-none transition-colors duration-fast placeholder:text-muted/70 disabled:bg-surface-muted disabled:text-muted';

/**
 * Uma cor de borda por estado, nunca duas: com `border-line` e `border-danger` juntas,
 * quem vence é a ordem do CSS gerado (e vencia o cinza: o erro não aparecia na borda).
 * O foco é `ink`, não `brand-500`: vermelho em campo se lê como erro.
 */
function borderClasses(error?: string): string {
  return error ? 'border-danger' : 'border-line focus:border-ink';
}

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
        className={cn(CONTROL_CLASSES, borderClasses(error), className)}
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
          className={cn(CONTROL_CLASSES, 'pr-12', borderClasses(error), className)}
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
        className={cn(CONTROL_CLASSES, borderClasses(error), className)}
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
        className={cn(CONTROL_CLASSES, 'resize-y', borderClasses(error), className)}
        {...props}
      />
    </FieldShell>
  );
}

interface AutocompletefieldProps<T extends AutocompleteOption>
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'value' | 'onChange' | 'onSelect'> {
  label: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
  value: string;
  onValueChange: (value: string) => void;
  /** Sugestões para o que está digitado. Quem usa filtra; o campo só mostra e navega. */
  options: readonly T[];
  onOptionSelect: (option: T) => void;
}

/**
 * Campo de texto com sugestões (combobox). Continua aceitando texto livre: a lista
 * ajuda a escrever certo, não trava quem não achar a opção.
 */
export function Autocompletefield<T extends AutocompleteOption>({
  label,
  hint,
  error,
  wrapperClassName,
  className,
  value,
  onValueChange,
  options,
  onOptionSelect,
  onFocus,
  onBlur,
  ...props
}: AutocompletefieldProps<T>) {
  const id = useId();
  const listId = `${id}-options`;
  const { expanded, activeIndex, choose, close, handleTyping, handleKeyDown, openList } = useAutocompleteHook(
    options,
    onOptionSelect,
  );

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} className={wrapperClassName}>
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={expanded && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, hint, error)}
          autoComplete="off"
          value={value}
          onChange={(event) => {
            onValueChange(event.target.value);
            handleTyping();
          }}
          onKeyDown={handleKeyDown}
          onFocus={(event) => {
            openList();
            onFocus?.(event);
          }}
          onBlur={(event) => {
            close();
            onBlur?.(event);
          }}
          className={cn(CONTROL_CLASSES, borderClasses(error), className)}
          {...props}
        />
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          hidden={!expanded}
          className="absolute inset-x-0 top-full z-dropdown mt-1 max-h-64 overflow-y-auto rounded-brand border border-line bg-surface py-1 shadow-card"
        >
          {options.map((option, index) => (
            <li
              key={option.key}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              // `mousedown` tira o foco do campo antes do clique; sem o preventDefault a
              // lista fecharia no blur e o clique cairia no vazio.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center justify-between gap-4 px-4 text-sm text-ink hover:bg-surface-muted',
                index === activeIndex && 'bg-selected',
              )}
            >
              <span className="truncate">{option.label}</span>
              {option.detail && <span className="shrink-0 text-xs text-muted">{option.detail}</span>}
            </li>
          ))}
        </ul>
      </div>
    </FieldShell>
  );
}

