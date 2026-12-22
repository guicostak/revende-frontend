'use client';

import { useState } from 'react';
import { Button, Icon } from '@/components/ui';
import { useListingSearchFieldHook } from './hooks/useListingSearchFieldHook';
import { useTypingPlaceholderHook } from './hooks/useTypingPlaceholderHook';

/**
 * Buscas de exemplo do placeholder: só tipos de evento. Nada de cidade (já tem o seletor
 * ao lado) nem nome de artista ou evento, que sumiria quando o anúncio saísse do catálogo.
 */
const SEARCH_EXAMPLES = [
  'show de rock',
  'festival',
  'stand-up',
  'teatro',
  'pagode',
  'sertanejo',
  'samba',
  'funk',
  'MPB',
  'forró',
  'rap',
  'show de pop',
  'festa eletrônica',
  'musical',
  'show de jazz',
  'orquestra',
  'balé',
  'circo',
  'carnaval',
  'réveillon',
] as const;

/** Busca de ingressos do header. Leva à vitrine filtrada, em qualquer página. */
/** Entre uma palavra e outra o exemplo fica vazio: aí mostra só "Busque", sem aspas vazias. */
function searchPlaceholder(focused: boolean, example: string): string {
  if (focused) return 'Evento, artista ou cidade';
  return example ? `Busque "${example}"` : 'Busque';
}

export function ListingSearchField() {
  const { value, setValue, handleSubmit } = useListingSearchFieldHook();
  const [focused, setFocused] = useState(false);
  const example = useTypingPlaceholderHook(SEARCH_EXAMPLES, !focused && !value);

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-1 items-center rounded-brand border border-line bg-surface transition-colors duration-fast focus-within:border-ink"
    >
      <input
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={searchPlaceholder(focused, example)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-label="Buscar ingressos"
        enterKeyHint="search"
        className="min-h-11 min-w-0 flex-1 bg-transparent pl-4 pr-2 text-sm text-ink outline-none placeholder:text-muted lg:min-h-9"
      />
      <Button type="submit" variant="ghost" size="adaptive" iconOnly aria-label="Buscar">
        <Icon name="search" size="sm" />
      </Button>
    </form>
  );
}
