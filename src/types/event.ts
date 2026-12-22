import type { Parceiro } from './parceiro';

export interface EventDto {
  id: number;
  name: string;
  description?: string;
  /** ISO 8601. */
  date: string;
  venue: string;
  city: string;
  category?: string;
  imageUrl?: string;
  /** Plataforma que emitiu o ingresso. Ausente em evento cadastrado antes de ela ser exigida. */
  parceiro?: Parceiro;
  /** Falso quando o evento não tem plataforma que permita a troca de titular. */
  aceitaAnuncio?: boolean;
}

/**
 * Type alias (e não interface) de propósito: só assim o objeto é aceito como
 * query string no httpClient, que espera um Record indexável.
 */
export type EventFilters = {
  city?: string;
  name?: string;
  page?: number;
  size?: number;
};
