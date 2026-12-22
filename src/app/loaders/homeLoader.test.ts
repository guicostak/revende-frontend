import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeListing } from '@/test/factories';
import type { ListingDto, PageDto } from '@/types';

const list = vi.fn();
const listarCategorias = vi.fn();
vi.mock('@/services', async () => {
  const actual = await vi.importActual<typeof import('@/services')>('@/services');
  return { ...actual, listingService: { list }, categoriaService: { listar: listarCategorias } };
});

const { loadHomePage } = await import('./homeLoader');

function page(content: ListingDto[], totalElements = content.length): PageDto<ListingDto> {
  return { content, page: 0, size: 24, totalElements, totalPages: 1 };
}

describe('loadHomePage', () => {
  beforeEach(() => {
    list.mockReset();
    listarCategorias.mockReset();
    listarCategorias.mockResolvedValue([
      { slug: 'shows', nome: 'Shows' },
      { slug: 'teatro', nome: 'Teatro' },
    ]);
  });

  it('manda busca e cidade para a API, sem espaço sobrando', async () => {
    list.mockResolvedValue(page([]));

    await loadHomePage('  festival ', 'São Paulo');

    expect(list).toHaveBeenCalledWith({ q: 'festival', city: 'São Paulo', categoria: undefined, onePerEvent: true });
  });

  it('não manda filtro vazio', async () => {
    list.mockResolvedValue(page([]));

    await loadHomePage('   ', '');

    expect(list).toHaveBeenCalledWith({ q: undefined, city: undefined, categoria: undefined, onePerEvent: true });
  });

  it('devolve o total da busca, não só o tamanho da página', async () => {
    list.mockResolvedValue(page([makeListing()], 80));

    const { total } = await loadHomePage('total');

    expect(total).toBe(80);
  });

  it('esconde anúncio vendido ou cancelado da vitrine', async () => {
    list.mockResolvedValue(
      page([
        makeListing({ id: 1, status: 'ATIVO' }),
        makeListing({ id: 2, status: 'VENDIDO' }),
        makeListing({ id: 3, status: 'CANCELADO' }),
      ]),
    );

    const { listings, error } = await loadHomePage('status');

    expect(error).toBeNull();
    expect(listings.map((l) => l.id)).toEqual([1]);
  });

  it('destaca eventos na vitrine e na cidade, mas não na busca por texto', async () => {
    const four = [1, 2, 3, 4].map((id) => makeListing({ id, eventOfferCount: id }));
    list.mockResolvedValue(page(four));

    expect((await loadHomePage('', '')).featured.map((l) => l.id)).toEqual([4, 3, 2, 1]);
    expect((await loadHomePage('', 'Recife')).featured.map((l) => l.id)).toEqual([4, 3, 2, 1]);
    expect((await loadHomePage('rock', '')).featured).toEqual([]);
    expect((await loadHomePage('', '', 'teatro')).featured).toEqual([]);
  });

  it('filtra pela categoria e devolve qual é, quando o slug existe', async () => {
    list.mockResolvedValue(page([]));

    const data = await loadHomePage('', '', 'teatro');

    expect(list).toHaveBeenCalledWith({ q: undefined, city: undefined, categoria: 'teatro', onePerEvent: true });
    expect(data.categoriaAtual).toEqual({ slug: 'teatro', nome: 'Teatro' });
    expect((await loadHomePage('', '', 'nao-existe')).categoriaAtual).toBeNull();
  });

  it('sem a lista de categorias, a vitrine sai do mesmo jeito', async () => {
    listarCategorias.mockRejectedValue(new Error('fora do ar'));
    list.mockResolvedValue(page([makeListing()]));

    const data = await loadHomePage();

    expect(data.categorias).toEqual([]);
    expect(data.listings).toHaveLength(1);
    expect(data.error).toBeNull();
  });

  it('transforma falha da API em estado de erro, não em exceção', async () => {
    list.mockRejectedValue(new Error('conexão recusada'));

    const { listings, error } = await loadHomePage('falha');

    expect(listings).toEqual([]);
    expect(error).toBe('conexão recusada');
  });
});
