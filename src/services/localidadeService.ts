import { APP_ENDPOINTS, EXTERNAL_ENDPOINTS } from '@/config';
import type { Cidade, Coordenadas } from '@/types';
import { fetchJson } from './httpClient';

/** O que interessa de cada item da API de localidades do IBGE (`view=nivelado`). */
export interface MunicipioIbge {
  'municipio-id': number;
  'municipio-nome': string;
  'UF-sigla': string;
}

/** O que interessa da base de coordenadas (`EXTERNAL_ENDPOINTS.coordenadasMunicipios`). */
export interface MunicipioComCoordenadas {
  codigo_ibge: number;
  nome: string;
  latitude: number;
  longitude: number;
  codigo_uf: number;
}

export type CidadeComCoordenadas = Cidade & Coordenadas;

/** Código IBGE da UF → sigla. Os dois primeiros dígitos do código do município. */
const SIGLA_DA_UF: Record<number, string> = {
  11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO',
  21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN', 25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA',
  31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP',
  41: 'PR', 42: 'SC', 43: 'RS',
  50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF',
};

/** Fica com código, nome, UF e coordenadas; descarta o que a base traz a mais. */
export function paraCidadesComCoordenadas(municipios: MunicipioComCoordenadas[]): CidadeComCoordenadas[] {
  return municipios.map((municipio) => ({
    id: municipio.codigo_ibge,
    nome: municipio.nome,
    uf: SIGLA_DA_UF[municipio.codigo_uf] ?? '',
    latitude: municipio.latitude,
    longitude: municipio.longitude,
  }));
}

const porNome = new Intl.Collator('pt-BR');

/**
 * Enxuga a resposta do IBGE: de 2,4 MB para ~260 KB (~55 KB com gzip), só com id, nome e
 * UF, em ordem alfabética do português (o "Á" fica junto do "A").
 */
export function paraCidades(municipios: MunicipioIbge[]): Cidade[] {
  return municipios
    .map((item) => ({ id: item['municipio-id'], nome: item['municipio-nome'], uf: item['UF-sigla'] }))
    .sort((a, b) => porNome.compare(a.nome, b.nome) || a.uf.localeCompare(b.uf));
}

// Uma lista por aba: o campo e a validação do envio pedem a mesma, e `fetchJson` não usa
// o cache do navegador. Se falhar, esquece, para a próxima tentativa buscar de novo.
let cidadesDaSessao: Promise<Cidade[]> | null = null;

export const localidadeService = {
  /** Servidor: lista completa, direto do IBGE. Usada só pela rota `/api/cidades`. */
  cidadesDoIbge: async (): Promise<Cidade[]> =>
    paraCidades(await fetchJson<MunicipioIbge[]>(EXTERNAL_ENDPOINTS.ibgeMunicipios)),

  /** Servidor: municípios com coordenadas. Usada só pela rota `/api/cidades/mais-proxima`. */
  cidadesComCoordenadas: async (): Promise<CidadeComCoordenadas[]> =>
    paraCidadesComCoordenadas(
      await fetchJson<MunicipioComCoordenadas[]>(EXTERNAL_ENDPOINTS.coordenadasMunicipios),
    ),

  /**
   * Navegador: o município de um ponto. As coordenadas vão só para o nosso servidor, no
   * corpo da requisição — nunca na URL, nunca para terceiros.
   */
  cidadeMaisProxima: (ponto: Coordenadas): Promise<Cidade> =>
    fetchJson<Cidade>(APP_ENDPOINTS.cidadeMaisProxima, { method: 'POST', body: ponto }),

  /** Navegador: a mesma lista, enxuta e cacheada pela rota do Next. */
  cidades: (): Promise<Cidade[]> => {
    cidadesDaSessao ??= fetchJson<Cidade[]>(APP_ENDPOINTS.cidades).catch((err: unknown) => {
      cidadesDaSessao = null;
      throw err;
    });
    return cidadesDaSessao;
  },
};
