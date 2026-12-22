import { env } from './env';

/** URL base da API (backend Revende). */
export const BASE_API_URL = env.apiUrl;

/** Chaves usadas no localStorage. Centralizadas para evitar strings soltas. */
export const STORAGE_KEYS = {
  token: 'revende_token',
  refreshToken: 'revende_refresh_token',
  user: 'revende_user',
  /** "Manter conectado" marcado no login: "1". Ausente, a sessão acaba ao fechar o navegador. */
  manterConectado: 'revende_manter_conectado',
  /** Cidade da vitrine escolhida pela pessoa; vazio quer dizer "todas". */
  cidadePreferida: 'revende_cidade',
} as const;

/**
 * Endpoints da API em um único lugar. Páginas e componentes nunca montam URL
 * na mão — usam os services em `src/services`.
 */
export const API_ENDPOINTS = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    refresh: '/api/auth/refresh',
    logout: '/api/auth/logout',
  },
  categorias: '/api/categorias',
  events: {
    list: '/api/events',
    byId: (id: number) => `/api/events/${id}`,
  },
  listings: {
    list: '/api/listings',
    cities: '/api/listings/cities',
    byId: (id: number) => `/api/listings/${id}`,
    mine: '/api/listings/me',
    markSold: (id: number) => `/api/listings/${id}/sold`,
  },
} as const;

/**
 * Fontes públicas fora da API Revende. Só o servidor do Next fala com elas: o navegador
 * recebe a versão enxuta pelas rotas de `APP_ENDPOINTS`.
 */
export const EXTERNAL_ENDPOINTS = {
  /** Os 5.571 municípios em formato plano (2,4 MB). Ver `localidadeService`. */
  ibgeMunicipios: 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado',
  /**
   * Latitude e longitude da sede de cada município (1,5 MB, licença MIT), com o mesmo
   * código do IBGE. O IBGE não publica coordenadas na API de localidades.
   */
  coordenadasMunicipios: 'https://raw.githubusercontent.com/kelvins/municipios-brasileiros/main/json/municipios.json',
} as const;

/** Rotas de API do próprio Next (`src/app/api/`), servidas na mesma origem do site. */
export const APP_ENDPOINTS = {
  cidades: '/api/cidades',
  cidadeMaisProxima: '/api/cidades/mais-proxima',
} as const;
