'use client';

import { Button, Icon } from '@/components/ui';
import { useListingSearchFieldHook } from './hooks/useListingSearchFieldHook';

/** Busca de ingressos do header. Leva à vitrine filtrada, em qualquer página. */
export function ListingSearchField() {
  const { value, setValue, handleSubmit } = useListingSearchFieldHook();

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-1 items-center rounded-brand border border-line bg-surface transition-colors duration-fast focus-within:border-brand-500"
    >
      <Icon name="search" size="md" className="ml-3 text-muted" />
      <input
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Buscar evento, artista ou cidade"
        aria-label="Buscar ingressos"
        enterKeyHint="search"
        className="min-h-11 min-w-0 flex-1 bg-transparent lg:min-h-9 px-2 text-ink outline-none placeholder:text-muted"
      />
      <Button type="submit" size="adaptive" iconOnly aria-label="Buscar">
        <Icon name="search" />
      </Button>
    </form>
  );
}
