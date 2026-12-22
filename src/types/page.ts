/** Página de resultados da API (`PageResult` no backend). Toda lista pública vem assim. */
export interface PageDto<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** Paginação pedida à API. A ordenação é sempre a do backend. */
export type PageParams = {
  page?: number;
  size?: number;
};
