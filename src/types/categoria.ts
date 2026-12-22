/** Categoria de evento, da lista curada do backend (`GET /api/categorias`). */
export interface Categoria {
  /** Identidade pública: vai para a API e, depois, para a URL (`/eventos/shows`). */
  slug: string;
  nome: string;
}
