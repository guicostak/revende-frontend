'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';

/**
 * Abre e fecha um painel ancorado num botão.
 *
 * Fecha com clique fora e com Esc — e o Esc devolve o foco ao botão, para quem
 * navega por teclado não perder o lugar. `onOpen` permite carregar o conteúdo
 * só quando alguém abre, e não a cada página.
 */
export function usePopoverHook(onOpen?: () => void) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);

  // `onOpen` fora do updater do `setOpen`: o updater roda durante a renderização
  // e não pode atualizar o estado de outro componente.
  const toggle = useCallback(() => {
    if (!open) onOpen?.();
    setOpen(!open);
  }, [open, onOpen]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return { open, toggle, close, rootRef, triggerRef, panelId };
}
