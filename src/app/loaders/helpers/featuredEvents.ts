import type { ListingDto } from '@/types';

/** Mais que isso o carrossel vira uma segunda vitrine. */
export const FEATURED_LIMIT = 5;

/** Com menos eventos que isso, o carrossel só repete a grade logo abaixo. */
export const FEATURED_MINIMUM = 4;

/**
 * Destaques da home, a partir da vitrine com uma oferta por evento: os eventos com mais
 * ofertas à venda, e entre empatados o que acontece antes.
 *
 * Critério de fato verificável, não editorial: "destaque" sem regra pública seria
 * selo inventado (`docs/negocio/urgencia-honesta.md`). Com poucos eventos, nada.
 */
export function featuredEvents(listings: ListingDto[], limit = FEATURED_LIMIT): ListingDto[] {
  if (listings.length < FEATURED_MINIMUM) return [];

  return [...listings]
    .sort(
      (a, b) =>
        (b.eventOfferCount ?? 1) - (a.eventOfferCount ?? 1) ||
        Date.parse(a.event.date) - Date.parse(b.event.date),
    )
    .slice(0, limit);
}
