import { normalizeForSearch } from '@/common/utils';

/**
 * A cidade detectada, na grafia em que aparece nos anúncios — ou `null` se ninguém vende
 * ingresso lá. É o que decide se a vitrine abre filtrada: filtro que dá vitrine vazia
 * na primeira visita é pior que filtro nenhum.
 */
export function cidadeComIngressos(cidadesComAnuncio: readonly string[], detectada: string): string | null {
  const procurada = normalizeForSearch(detectada);
  return cidadesComAnuncio.find((cidade) => normalizeForSearch(cidade) === procurada) ?? null;
}

interface SituacaoDaVisita {
  /** `?cidade=` já está na URL: alguém escolheu, por link ou pelo seletor. */
  cidadeNaUrl: boolean;
  /** Escolha guardada de outra visita; `''` é "todas as cidades", `null` é nunca escolheu. */
  preferencia: string | null;
  localizacaoJaPedida: boolean;
  /** Estado da permissão no navegador, quando ele informa. */
  permissao: PermissionState | null;
}

export type AcaoAoAbrir = { tipo: 'nada' } | { tipo: 'aplicar-preferencia'; cidade: string } | { tipo: 'detectar' };

/**
 * O que fazer quando a vitrine abre. A ordem é: o que está na URL, depois a escolha da
 * pessoa, e só então a localização — pedida uma vez só, para não insistir em quem negou.
 */
export function acaoAoAbrir({ cidadeNaUrl, preferencia, localizacaoJaPedida, permissao }: SituacaoDaVisita): AcaoAoAbrir {
  if (cidadeNaUrl) return { tipo: 'nada' };
  if (preferencia !== null) return preferencia ? { tipo: 'aplicar-preferencia', cidade: preferencia } : { tipo: 'nada' };
  if (permissao === 'denied') return { tipo: 'nada' };
  if (permissao === 'granted') return { tipo: 'detectar' };
  return localizacaoJaPedida ? { tipo: 'nada' } : { tipo: 'detectar' };
}
