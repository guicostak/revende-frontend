import { STORAGE_KEYS } from '@/config';
import { browserSessionMarker, storage } from '@/common/utils/storage';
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
 *
 * "Manter conectado" desmarcado: os tokens ficam no `localStorage` do mesmo jeito —
 * para a aba nova já abrir logada —, junto com uma marca que o navegador apaga ao
 * fechar. Na volta, sessão sem a marca é descartada (`discardIfBrowserWasClosed`).
 */
export const session = {
  accessToken: () => storage.get(STORAGE_KEYS.token),
  refreshToken: () => storage.get(STORAGE_KEYS.refreshToken),
  user: () => storage.getJson<AuthUser>(STORAGE_KEYS.user),
  /** "Manter conectado" foi marcado no login desta sessão. */
  persistent: () => storage.get(STORAGE_KEYS.manterConectado) === '1',

  /**
   * Guarda a sessão. `persistent` vem do login e do cadastro; a renovação não passa
   * nada e mantém a escolha que já estava.
   */
  save(auth: AuthResponse, persistent?: boolean): AuthUser {
    const { token, refreshToken, ...user } = auth;
    storage.set(STORAGE_KEYS.token, token);
    storage.set(STORAGE_KEYS.refreshToken, refreshToken);
    storage.setJson(STORAGE_KEYS.user, user);
    if (persistent === true) storage.set(STORAGE_KEYS.manterConectado, '1');
    if (persistent === false) storage.remove(STORAGE_KEYS.manterConectado);
    browserSessionMarker.set();
    notify(user);
    return user;
  },

  clear() {
    storage.remove(STORAGE_KEYS.token);
    storage.remove(STORAGE_KEYS.refreshToken);
    storage.remove(STORAGE_KEYS.user);
    storage.remove(STORAGE_KEYS.manterConectado);
    browserSessionMarker.remove();
    notify(null);
  },

  /**
   * Sem "manter conectado", fechar o navegador encerra a sessão. Chamado ao abrir o
   * site: se a marca de navegador aberto sumiu, a sessão é descartada. Devolve o
   * refresh token descartado, para quem chamou revogá-lo também no servidor.
   */
  discardIfBrowserWasClosed(): string | null {
    const refreshToken = session.refreshToken();
    if (!refreshToken || session.persistent() || browserSessionMarker.exists()) return null;
    session.clear();
    return refreshToken;
  },

  /** Avisa a cada sessão salva ou encerrada. Devolve a função que cancela. */
  subscribe(listener: SessionListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
