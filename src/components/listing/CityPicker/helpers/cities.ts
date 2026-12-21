import type { ListingDto } from '@/types';

const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' });

/** Minúsculas e sem acento: "São Paulo" e "sao paulo" são a mesma busca. */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

/**
 * Cidades que têm ingresso à venda agora, sem repetição e em ordem alfabética.
 *
 * Só cidade com anúncio ativo entra: oferecer uma cidade que leva a uma vitrine
 * vazia é prometer o que não existe.
 */
export function citiesWithListings(listings: ListingDto[]): string[] {
  const unique = new Map<string, string>();
  for (const listing of listings) {
    if (listing.status !== 'ATIVO') continue;
    const city = listing.event.city?.trim();
    if (city && !unique.has(normalize(city))) unique.set(normalize(city), city);
  }
  return [...unique.values()].sort(collator.compare);
}

/** Filtra a lista pelo que foi digitado, em qualquer parte do nome. */
export function filterCities(cities: string[], term: string): string[] {
  const wanted = normalize(term);
  if (!wanted) return cities;
  return cities.filter((city) => normalize(city).includes(wanted));
}
