import { API_ENDPOINTS } from '@/config';
import type { CreateEventPayload, EventDto, EventFilters, PageDto } from '@/types';
import { httpClient } from './httpClient';

export const eventService = {
  /** Eventos que ainda não começaram, do mais próximo ao mais distante. */
  list: (filters?: EventFilters) =>
    httpClient.get<PageDto<EventDto>>(API_ENDPOINTS.events.list, { query: filters }),

  getById: (id: number) => httpClient.get<EventDto>(API_ENDPOINTS.events.byId(id)),

  create: (payload: CreateEventPayload) =>
    httpClient.post<EventDto>(API_ENDPOINTS.events.list, payload),
};
