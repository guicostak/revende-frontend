import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '@/config';
import { httpClient } from './httpClient';
import { session } from './session';

const jsonResponse = (body: unknown, status = 200) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

const NOVA_SESSAO = {
  token: 'access-novo',
  refreshToken: 'refresh-novo',
  userId: 7,
  name: 'Ana',
  email: 'ana@exemplo.com',
};

const fetchMock = vi.fn();

const authHeader = (call: unknown[]) =>
  ((call[1] as RequestInit).headers as Record<string, string>).Authorization;

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  window.localStorage.clear();
  window.localStorage.setItem(STORAGE_KEYS.token, 'access-vencido');
  window.localStorage.setItem(STORAGE_KEYS.refreshToken, 'refresh-valido');
  window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify({ userId: 7, name: 'Ana', email: 'ana@exemplo.com' }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Responde 401 ao token vencido, renova no /refresh e aceita o token novo. */
function apiComTokenVencido() {
  fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
    if (url.endsWith('/api/auth/refresh')) return jsonResponse(NOVA_SESSAO);
    const auth = (init.headers as Record<string, string>).Authorization;
    return auth === 'Bearer access-novo' ? jsonResponse([{ id: 1 }]) : jsonResponse({}, 401);
  });
}

describe('renovação da sessão', () => {
  it('renova com o refresh token e repete a requisição com o token novo', async () => {
    apiComTokenVencido();

    await expect(httpClient.get('/api/listings/me')).resolves.toEqual([{ id: 1 }]);

    const refresh = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/api/auth/refresh'))!;
    expect(JSON.parse(refresh[1].body as string)).toEqual({ refreshToken: 'refresh-valido' });
    expect(authHeader(fetchMock.mock.calls.at(-1)!)).toBe('Bearer access-novo');
    expect(session.refreshToken()).toBe('refresh-novo');
  });

  it('requisições simultâneas com 401 disparam um único refresh', async () => {
    apiComTokenVencido();

    await Promise.all([
      httpClient.get('/api/listings/me'),
      httpClient.get('/api/listings/me'),
      httpClient.get('/api/listings/me'),
    ]);

    const refreshes = fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/api/auth/refresh'));
    expect(refreshes).toHaveLength(1);
  });

  it('encerra a sessão e avisa quem escuta quando o refresh é recusado', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'Sessão expirada. Entre novamente.' }, 401));
    const listener = vi.fn();
    const cancel = session.subscribe(listener);

    await expect(httpClient.get('/api/listings/me')).rejects.toMatchObject({ status: 401 });

    expect(session.accessToken()).toBeNull();
    expect(session.user()).toBeNull();
    expect(listener).toHaveBeenCalledWith(null);
    cancel();
  });

  it('mantém a sessão quando a API está fora do ar no refresh', async () => {
    fetchMock.mockImplementation(async (url: string) =>
      url.endsWith('/api/auth/refresh') ? jsonResponse({}, 503) : jsonResponse({}, 401),
    );

    await expect(httpClient.get('/api/listings/me')).rejects.toMatchObject({ status: 401 });

    expect(session.refreshToken()).toBe('refresh-valido');
  });

  it('sessão antiga, sem refresh token, é encerrada em vez de ficar "logada" e quebrada', async () => {
    window.localStorage.removeItem(STORAGE_KEYS.refreshToken);
    fetchMock.mockResolvedValue(jsonResponse({}, 401));

    await expect(httpClient.get('/api/listings/me')).rejects.toMatchObject({ status: 401 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(session.user()).toBeNull();
  });

  it('não tenta renovar em rota sem autenticação, como o login', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'Credenciais inválidas' }, 401));

    await expect(httpClient.post('/api/auth/login', {}, { auth: false })).rejects.toMatchObject({ status: 401 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
