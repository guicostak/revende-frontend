import { STORAGE_KEYS } from '@/config';
import { storage } from '@/common/utils/storage';
import type { AuthResponse, AuthUser } from '@/types';

type SessionListener = (user: AuthUser | null) => void;

const listeners = new Set<SessionListener>();

function notify(user: AuthUser | null) {
  listeners.forEach((listener) => listener(user));
}

/**
 * A sessão persistida: access token, refresh token e usuário.
 *
 * Mora em `services/` porque quem a renova é o `httpClient`, longe de qualquer
 * componente. O `AuthContext` só escuta as mudanças — assim o header atualiza
 * quando a renovação falha e a pessoa sai sem ter clicado em nada.
 */
export const session = {
  accessToken: () => storage.get(STORAGE_KEYS.token),
  refreshToken: () => storage.get(STORAGE_KEYS.refreshToken),
  user: () => storage.getJson<AuthUser>(STORAGE_KEYS.user),

  save(auth: AuthResponse): AuthUser {
    const { token, refreshToken, ...user } = auth;
    storage.set(STORAGE_KEYS.token, token);
    storage.set(STORAGE_KEYS.refreshToken, refreshToken);
    storage.setJson(STORAGE_KEYS.user, user);
    notify(user);
    return user;
  },

  clear() {
    storage.remove(STORAGE_KEYS.token);
    storage.remove(STORAGE_KEYS.refreshToken);
    storage.remove(STORAGE_KEYS.user);
    notify(null);
  },

  /** Avisa a cada sessão salva ou encerrada. Devolve a função que cancela. */
  subscribe(listener: SessionListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
