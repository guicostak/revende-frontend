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
}

/**
 * `categoria` é o slug de uma [[Categoria]]; a API grava o nome em `category`, que é o
 * que volta na resposta. `city` vai na grafia oficial do IBGE.
 */
export type CreateEventPayload = Omit<EventDto, 'id' | 'category'> & { categoria: string };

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
