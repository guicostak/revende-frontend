/** Nomes dos parâmetros de busca da vitrine. Mesmos nomes no header e na home. */
export const SEARCH_PARAMS = {
  query: 'q',
  city: 'cidade',
  categoria: 'categoria',
} as const;

export interface SearchFilters {
  query?: string;
  city?: string;
  /** Slug da categoria (`shows`, `stand-up`). */
  categoria?: string;
}

/** Parâmetro do login com a página para onde voltar depois de entrar. */
export const LOGIN_DESTINATION_PARAM = 'destino';

/** Rotas da aplicação. Use sempre estas constantes em vez de strings soltas. */
export const ROUTES = {
  home: '/',
  login: '/login',
  /** Login que, depois de entrar, volta para `destino` (página protegida que mandou para cá). */
  loginTo: (destino: string) => `/login?${new URLSearchParams({ [LOGIN_DESTINATION_PARAM]: destino })}`,
  register: '/cadastro',
  createListing: '/anunciar',
  myListings: '/meus-anuncios',
  event: (id: number | string) => `/evento/${id}`,
  /** Ainda sem página: o rodapé já aponta para elas (pendência no CLAUDE.md). */
  ajuda: '/ajuda',
  comoFunciona: '/como-funciona',
  sobre: '/sobre',
  trabalheConosco: '/trabalhe-conosco',
  termosDeUso: '/termos-de-uso',
  politicaDeCompra: '/politica-de-compra-e-revenda',
  politicaDeCookies: '/politica-de-cookies',
  politicaDePrivacidade: '/politica-de-privacidade',
  /** Vitrine filtrada. Filtro vazio some da URL, para não existirem duas URLs do mesmo resultado. */
  search: ({ query, city, categoria }: SearchFilters) => {
    const params = new URLSearchParams();
    if (query?.trim()) params.set(SEARCH_PARAMS.query, query.trim());
    if (categoria?.trim()) params.set(SEARCH_PARAMS.categoria, categoria.trim());
    if (city?.trim()) params.set(SEARCH_PARAMS.city, city.trim());
    const qs = params.toString();
    return qs ? `/?${qs}` : '/';
  },
} as const;
