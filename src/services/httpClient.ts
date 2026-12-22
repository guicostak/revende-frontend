import { API_ENDPOINTS, BASE_API_URL } from '@/config';
import type { AuthResponse } from '@/types';
import { session } from './session';

/** Erro de API com o status HTTP preservado, para o chamador decidir o que fazer. */
export class ApiError extends Error {
  readonly status: number;
  /** Erro por campo, quando a API valida o corpo (400): `{ password: 'A senha…' }`. */
  readonly fields: Record<string, string>;

  constructor(message: string, status: number, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  /** Corpo em objeto — serializado como JSON automaticamente. */
  body?: unknown;
  /** Query string em objeto — valores nulos/vazios são descartados. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /**
   * Envia o Bearer token quando houver sessão, e renova a sessão uma vez se a API
   * responder 401. Padrão: true. Rotas de autenticação passam `false`.
   */
  auth?: boolean;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${BASE_API_URL}${path}`;
  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }

  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function toApiError(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as { message?: string; error?: string; fields?: unknown };
    return new ApiError(body.message ?? body.error ?? `Erro ${res.status}`, res.status, stringFields(body.fields));
  } catch {
    return new ApiError(`Erro ${res.status}`, res.status);
  }
}

/** Só pares texto → texto: o corpo vem de fora e não é confiável. */
function stringFields(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  );
}

function send(path: string, options: RequestOptions, token: string | null): Promise<Response> {
  // `auth` é opção deste cliente, não do fetch: sai do objeto antes de repassar.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { body, query, auth, headers, ...init } = options;
  return fetch(buildUrl(path, query), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });
}

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    throw await toApiError(res);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Renovação em andamento nesta aba: várias requisições com 401 esperam a mesma. */
let refreshing: Promise<boolean> | null = null;

/**
 * Trava entre abas. O backend rotaciona o refresh token e, se o mesmo token for usado
 * duas vezes, revoga todas as sessões da conta (detecção de reuso) — duas abas
 * renovando juntas derrubariam a pessoa. Sem Web Locks (navegador antigo, testes),
 * fica só a trava da aba.
 */
function withCrossTabLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.locks) {
    // O tipo do lib.dom embrulha o retorno em mais uma Promise; em runtime é a mesma.
    return navigator.locks.request('revende-session-refresh', task) as Promise<T>;
  }
  return task();
}

async function renewSession(expiredToken: string): Promise<boolean> {
  // Outra aba (ou outra requisição desta) pode ter renovado enquanto esperávamos.
  const current = session.accessToken();
  if (current && current !== expiredToken) return true;

  const refreshToken = session.refreshToken();
  if (!refreshToken) {
    session.clear();
    return false;
  }

  const res = await send(API_ENDPOINTS.auth.refresh, { method: 'POST', body: { refreshToken } }, null);
  if (!res.ok) {
    // 401: refresh vencido, revogado ou reusado — a sessão acabou. Outro erro (API
    // fora do ar) não prova nada sobre a sessão, então ela fica.
    if (res.status === 401) session.clear();
    return false;
  }

  session.save((await res.json()) as AuthResponse);
  return true;
}

function refreshSession(expiredToken: string): Promise<boolean> {
  refreshing ??= withCrossTabLock(() => renewSession(expiredToken)).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/**
 * Único ponto de saída HTTP da aplicação.
 *
 * Responsabilidades: montar URL, injetar o token, serializar/desserializar JSON,
 * normalizar erros em `ApiError` e renovar a sessão quando o access token vence
 * (uma tentativa por requisição). Nenhum componente deve chamar `fetch`
 * diretamente — sempre via um service em `src/services`.
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = options.auth === false ? null : session.accessToken();
  const res = await send(path, options, token);

  if (res.status === 401 && token && (await refreshSession(token))) {
    return parse<T>(await send(path, options, session.accessToken()));
  }

  return parse<T>(res);
}

export const httpClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};

/**
 * GET de JSON fora da API Revende: fonte pública (IBGE) ou rota do próprio Next. Sem
 * token e sem renovação de sessão — nada disso faz sentido fora do backend.
 */
export async function fetchJson<T>(url: string, init: { method?: 'GET' | 'POST'; body?: unknown } = {}): Promise<T> {
  const { method = 'GET', body } = init;
  const res = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  return parse<T>(res);
}

/** Mensagem amigável a partir de um erro desconhecido vindo de um catch. */
export function toErrorMessage(error: unknown, fallback = 'Algo deu errado'): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
