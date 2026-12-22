'use client';

import Link from 'next/link';
import { cn } from '@/common/utils';
import { Icon } from '@/components/ui/Icon';
import { usePopoverHook } from './hooks/usePopoverHook';

export type PopoverAlign = 'start' | 'end';
export type PopoverTone = 'neutral' | 'brand';
export type PopoverWidth = 'sm' | 'md';

const ALIGN_CLASSES: Record<PopoverAlign, string> = {
  start: 'left-0',
  end: 'right-0',
};

/** `brand`: gatilho que é o próprio filtro (cidade da vitrine), como link de marca. */
const TONE_CLASSES: Record<PopoverTone, string> = {
  neutral: 'text-ink',
  brand: 'text-brand-600',
};

const WIDTH_CLASSES: Record<PopoverWidth, string> = {
  sm: 'w-56',
  md: 'w-72',
};

interface PopoverProps {
  /** Conteúdo visível do botão. */
  trigger: React.ReactNode;
  /** Nome acessível do botão, quando o conteúdo visível não basta ("Cidade: São Paulo"). */
  triggerLabel?: string;
  /** `id` do botão, para quem precisa devolver o foco a ele (depois de entrar, no menu da conta). */
  triggerId?: string;
  /** Lado do botão em que o painel se alinha. `end` para o que fica no canto direito. */
  align?: PopoverAlign;
  width?: PopoverWidth;
  tone?: PopoverTone;
  /** Chamado ao abrir — para buscar o conteúdo só quando alguém pede. */
  onOpen?: () => void;
  /** Recebe `close` para fechar o painel depois de uma escolha. */
  children: (close: () => void) => React.ReactNode;
}

/**
 * Painel suspenso preso a um botão: seletor de cidade, menu da conta.
 *
 * É um *disclosure* (botão com `aria-expanded` que mostra uma região), não um
 * `role="menu"`: o painel tem links e campos comuns, e Tab percorre tudo.
 */
export function Popover({
  trigger,
  triggerLabel,
  triggerId,
  align = 'start',
  width = 'md',
  tone = 'neutral',
  onOpen,
  children,
}: PopoverProps) {
  const { open, toggle, close, rootRef, triggerRef, panelId } = usePopoverHook(onOpen);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={triggerLabel}
        onClick={toggle}
        className={cn(
          // Mesma altura do `Button` padrão (44px): o gatilho mora no header, ao lado dele.
          'inline-flex min-h-11 items-center gap-2 rounded-brand px-3 text-sm font-semibold transition-colors duration-fast hover:bg-surface-muted',
          TONE_CLASSES[tone],
          open && 'bg-surface-muted',
        )}
      >
        {trigger}
      </button>

      {open && (
        <div
          id={panelId}
          className={cn(
            'absolute top-full z-dropdown mt-2 animate-dropdown rounded-brand border border-line bg-surface p-2 shadow-card',
            ALIGN_CLASSES[align],
            WIDTH_CLASSES[width],
          )}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

interface PopoverItemProps {
  /** Com `href` o item navega; sem, é um botão que chama `onSelect`. */
  href?: string;
  onSelect?: () => void;
  /** Opção já escolhida: marca visual e `aria-current` para leitor de tela. */
  selected?: boolean;
  children: React.ReactNode;
}

const ITEM_CLASSES =
  'flex min-h-11 w-full items-center justify-between gap-2 rounded-brand px-3 text-left text-sm transition-colors duration-fast hover:bg-surface-muted';

/** Linha clicável dentro de um `Popover` — opção de lista ou link de menu. */
export function PopoverItem({ href, onSelect, selected, children }: PopoverItemProps) {
  const className = cn(ITEM_CLASSES, selected ? 'bg-selected font-semibold text-brand-700' : 'text-ink');
  const content = (
    <>
      <span className="truncate">{children}</span>
      {selected && <Icon name="check" size="sm" />}
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={onSelect} aria-current={selected ? 'true' : undefined} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onSelect} aria-current={selected ? 'true' : undefined} className={className}>
      {content}
    </button>
  );
}
