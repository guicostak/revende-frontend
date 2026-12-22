import { nomeOficialDaCidade } from '@/common/utils';
import type { Cidade } from '@/types';

/**
 * Cidade que vai para a API: a grafia oficial do IBGE, ou `null` se o texto não for um
 * município. O backend guarda texto e confia nesta padronização.
 *
 * Sem a lista (IBGE fora do ar), o texto passa como foi digitado: a padronização perde
 * uma vez, mas ninguém fica sem publicar por causa de um serviço de terceiros.
 */
export function cidadeParaEnvio(cidades: readonly Cidade[] | null, digitado: string): string | null {
  if (!cidades) return digitado.trim() || null;
  return nomeOficialDaCidade(cidades, digitado);
}
