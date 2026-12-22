import { cache } from 'react';
import { categoriaService, listingService, toErrorMessage } from '@/services';
import type { Categoria, ListingDto } from '@/types';
import { featuredEvents } from './helpers/featuredEvents';

export interface HomePageData {
  listings: ListingDto[];
  /**
   * Eventos do carrossel. Vazio na busca por texto e na categoria: ali a pessoa já disse o que quer. A
   * cidade não conta como busca — é a vitrine de quem mora lá, muitas vezes aplicada
   * sozinha pela localização —, então o carrossel mostra os destaques dela.
   */
  featured: ListingDto[];
  /** Lista curada para a faixa "Explore por categoria". Vazia se a API falhar: a faixa some. */
  categorias: Categoria[];
  /** A categoria filtrada, quando o slug da URL é de uma categoria que existe. */
  categoriaAtual: Categoria | null;
  /** Total de eventos com oferta que casam com a busca, não só os desta página. */
  total: number;
  error: string | null;
}

/**
 * Carrega a vitrine da home no servidor, já filtrada pela API: `query` procura em nome,
 * cidade e categoria; `city`, vinda do seletor do header, exige a cidade exata;
 * `categoria` é o slug de um cartão de "Explore por categoria".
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
export const loadHomePage = cache(async (query = '', city = '', categoria = ''): Promise<HomePageData> => {
  // A lista de categorias é enfeite da vitrine: se falhar, a vitrine sai sem a faixa.
  const categorias = await categoriaService.listar().catch((): Categoria[] => []);
  const categoriaAtual = categorias.find((item) => item.slug === categoria.trim()) ?? null;

  try {
    const page = await listingService.list({
      q: query.trim() || undefined,
      city: city.trim() || undefined,
      categoria: categoria.trim() || undefined,
      onePerEvent: true,
    });
    // Anúncio vendido ou cancelado não pode aparecer como comprável — nem na vitrine,
    // nem no JSON-LD. Filtro defensivo: a API já faz, mas não dependemos dela.
    const listings = page.content.filter((listing) => listing.status === 'ATIVO');
    return {
      listings,
      // Categoria é escolha explícita, como a busca: a pessoa já disse o que quer.
      featured: query.trim() || categoria.trim() ? [] : featuredEvents(listings),
      categorias,
      categoriaAtual,
      total: page.totalElements,
      error: null,
    };
  } catch (err) {
    return {
      listings: [],
      featured: [],
      categorias,
      categoriaAtual,
      total: 0,
      error: toErrorMessage(err, 'Não foi possível carregar os anúncios'),
    };
  }
});
