import { API_ENDPOINTS } from '@/config';
import type { Categoria } from '@/types';
import { httpClient } from './httpClient';

export const categoriaService = {
  /** Lista curada, na ordem de exibição. Pública e cacheada por uma hora na API. */
  listar: (): Promise<Categoria[]> => httpClient.get<Categoria[]>(API_ENDPOINTS.categorias),
};
