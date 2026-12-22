'use client';

import { useCallback, useState } from 'react';

export interface AutocompleteOption {
  /** Chave única da opção (não precisa ser o texto que vai para o campo). */
  key: string;
  label: string;
  /** Complemento à direita, em tom secundário: a UF de uma cidade. */
  detail?: string;
}

/**
 * Teclado e abertura da lista de sugestões, no padrão combobox da WAI-ARIA: setas
 * percorrem, Enter escolhe, Esc fecha. O foco nunca sai do campo — a opção ativa é
 * anunciada por `aria-activedescendant`.
 */
export function useAutocompleteHook<T extends AutocompleteOption>(
  options: readonly T[],
  onSelect: (option: T) => void,
) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const expanded = open && options.length > 0;

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);

  const choose = useCallback(
    (option: T) => {
      onSelect(option);
      close();
    },
    [onSelect, close],
  );

  /** Digitar reabre a lista e zera a opção ativa: a lista mudou. */
  const handleTyping = useCallback(() => {
    setOpen(true);
    setActiveIndex(-1);
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (options.length === 0) return;
        event.preventDefault();
        setOpen(true);
        const step = event.key === 'ArrowDown' ? 1 : -1;
        setActiveIndex((current) => (current + step + options.length) % options.length);
        return;
      }
      if (event.key === 'Enter' && expanded && activeIndex >= 0) {
        // Sem isso o Enter também enviaria o formulário.
        event.preventDefault();
        choose(options[activeIndex]);
        return;
      }
      if (event.key === 'Escape' && expanded) {
        event.preventDefault();
        close();
      }
    },
    [options, expanded, activeIndex, choose, close],
  );

  return { expanded, activeIndex, choose, close, handleTyping, handleKeyDown, openList: () => setOpen(true) };
}
