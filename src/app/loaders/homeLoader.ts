import { cache } from 'react';
import { listingService, toErrorMessage } from '@/services';
import type { ListingDto } from '@/types';
import { featuredEvents } from './helpers/featuredEvents';

export interface HomePageData {
  listings: ListingDto[];
  /** Eventos do carrossel. Vazio em busca ou filtro: ali a pessoa já disse o que quer. */
  featured: ListingDto[];
  /** Total de eventos com oferta que casam com a busca, não só os desta página. */
  total: number;
  error: string | null;
}

/**
 * Carrega a vitrine da home no servidor, já filtrada pela API: `query` procura em nome,
 * cidade e categoria; `city`, vinda do seletor do header, exige a cidade exata.
 *
 * Um card por evento — a oferta mais barata, com a contagem das outras. Três cards
 * seguidos com a mesma foto e o mesmo título faziam a vitrine parecer duplicada; as
 * demais ofertas ficam a um clique, na página do evento.
 *
 * `cache()` deduplica a chamada dentro de um mesmo request. Os argumentos são texto, não
 * objeto, porque o cache compara por identidade.
 *
 * A falha vira estado (`error`), não exceção: API fora do ar deve renderizar a home com
 * um aviso, não uma tela de erro.
 */
export const loadHomePage = cache(async (query = '', city = ''): Promise<HomePageData> => {
  try {
    const page = await listingService.list({
      q: query.trim() || undefined,
      city: city.trim() || undefined,
      onePerEvent: true,
    });
    // Anúncio vendido ou cancelado não pode aparecer como comprável — nem na vitrine,
    // nem no JSON-LD. Filtro defensivo: a API já faz, mas não dependemos dela.
    const listings = page.content.filter((listing) => listing.status === 'ATIVO');
    const filtered = Boolean(query.trim() || city.trim());
    return {
      listings,
      featured: filtered ? [] : featuredEvents(listings),
      total: page.totalElements,
      error: null,
    };
  } catch (err) {
    return { listings: [], featured: [], total: 0, error: toErrorMessage(err, 'Não foi possível carregar os anúncios') };
  }
});
