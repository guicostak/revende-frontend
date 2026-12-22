import { cache } from 'react';
import { eventService, listingService } from '@/services';
import type { EventDto, ListingDto } from '@/types';

/** Teto da API por página. Evento com mais anúncios que isso pede paginação na tela. */
const EVENT_LISTINGS_LIMIT = 60;

export interface EventPageData {
  event: EventDto;
  listings: ListingDto[];
}

/**
 * Carrega evento e anúncios no servidor.
 *
 * As duas chamadas vão em paralelo — encadeadas, dobrariam a latência da página
 * que mais precisa ranquear.
 *
 * `cache()` deduplica entre `generateMetadata` e o render da página: as duas
 * chamam este loader e só uma requisição sai.
 *
 * Devolve `null` quando o evento não existe, para a página chamar `notFound()`.
 */
export const loadEventPage = cache(async (eventId: number): Promise<EventPageData | null> => {
  try {
    const [event, page] = await Promise.all([
      eventService.getById(eventId),
      listingService.list({ eventId, size: EVENT_LISTINGS_LIMIT }),
    ]);
    return { event, listings: page.content };
  } catch {
    return null;
  }
});
