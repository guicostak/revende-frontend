import { API_ENDPOINTS } from '@/config';
import type { CreateListingPayload, ListingDto, ListingFilters, PageDto, PageParams } from '@/types';
import { httpClient } from './httpClient';

export const listingService = {
  /** Vitrine: só anúncio ativo de evento que ainda não começou, filtrado na API. */
  list: (filters?: ListingFilters) =>
    httpClient.get<PageDto<ListingDto>>(API_ENDPOINTS.listings.list, { query: filters }),

  /** Cidades com ao menos um anúncio na vitrine. */
  cities: () => httpClient.get<string[]>(API_ENDPOINTS.listings.cities),

  getById: (id: number) => httpClient.get<ListingDto>(API_ENDPOINTS.listings.byId(id)),

  /** Todos os anúncios de quem está logado, em qualquer situação. */
  listMine: (params?: PageParams) =>
    httpClient.get<PageDto<ListingDto>>(API_ENDPOINTS.listings.mine, { query: params }),

  create: (payload: CreateListingPayload) =>
    httpClient.post<ListingDto>(API_ENDPOINTS.listings.list, payload),

  markSold: (id: number) =>
    httpClient.patch<ListingDto>(API_ENDPOINTS.listings.markSold(id)),

  cancel: (id: number) => httpClient.delete<void>(API_ENDPOINTS.listings.byId(id)),
};
