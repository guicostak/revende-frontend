import type { EventDto } from './event';

export const TICKET_TYPES = ['INTEIRA', 'MEIA', 'VIP', 'BACKSTAGE'] as const;
export type TicketType = (typeof TICKET_TYPES)[number];

export const LISTING_STATUSES = ['ATIVO', 'VENDIDO', 'CANCELADO'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export interface ListingDto {
  id: number;
  event: EventDto;
  sellerId: number;
  sellerName: string;
  /** Foto de quem vende. Ausente quando a pessoa não cadastrou uma — o front mostra a inicial. */
  sellerPictureUrl?: string | null;
  ticketType: TicketType;
  originalPrice: number;
  price: number;
  quantity: number;
  description?: string;
  status: ListingStatus;
  /** ISO 8601 — quando o anúncio foi publicado. */
  createdAt?: string;
  /**
   * Ofertas ativas do mesmo evento, contando esta. Só vem na vitrine com
   * `onePerEvent`; fora dela, ausente.
   */
  eventOfferCount?: number;
}

/**
 * Filtros da vitrine. Somam-se: evento, cidade exata e `q`, que procura em nome do
 * evento, cidade e categoria. Type alias pelo mesmo motivo de `EventFilters`.
 */
export type ListingFilters = {
  eventId?: number;
  city?: string;
  q?: string;
  /** Slug da categoria do evento (`GET /api/categorias`). */
  categoria?: string;
  /** Só a oferta mais barata de cada evento — a grade da home. */
  onePerEvent?: boolean;
  page?: number;
  size?: number;
};

export interface CreateListingPayload {
  eventId: number;
  ticketType: TicketType;
  originalPrice: number;
  price: number;
  quantity: number;
  description?: string;
}
