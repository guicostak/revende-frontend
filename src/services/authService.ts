import { API_ENDPOINTS } from '@/config';
import type { AuthResponse, LoginPayload, RegisterPayload } from '@/types';
import { httpClient } from './httpClient';

export const authService = {
  login: (payload: LoginPayload) =>
    httpClient.post<AuthResponse>(API_ENDPOINTS.auth.login, payload, { auth: false }),

  register: (payload: RegisterPayload) =>
    httpClient.post<AuthResponse>(API_ENDPOINTS.auth.register, payload, { auth: false }),

  /** Encerra a sessão no servidor: o refresh token deixa de renovar. Sempre 204. */
  logout: (refreshToken: string) =>
    httpClient.post<void>(API_ENDPOINTS.auth.logout, { refreshToken }, { auth: false }),
};
