import { normalizeForSearch } from './text';
import type { Cidade } from '@/types';

/** Abaixo disso a lista vira ruído: "s" casa com metade do país. */
export const TAMANHO_MINIMO_DA_BUSCA = 2;

const MAXIMO_DE_SUGESTOES = 8;

/**
 * Sugestões para o que foi digitado, sem acento e sem caixa. Nome igual vem primeiro,
 * depois quem começa com o termo, depois quem só contém: "sao paulo" traz São Paulo,
 * depois São Paulo do Potengi, depois Lagoa de São Paulo. A ordem alfabética desempata.
 */
export function buscarCidades(cidades: readonly Cidade[], termo: string, limite = MAXIMO_DE_SUGESTOES): Cidade[] {
  const procurado = normalizeForSearch(termo);
  if (procurado.length < TAMANHO_MINIMO_DA_BUSCA) return [];

  const iguais: Cidade[] = [];
  const comecam: Cidade[] = [];
  const contem: Cidade[] = [];

  for (const cidade of cidades) {
    const nome = normalizeForSearch(cidade.nome);
    if (nome === procurado) iguais.push(cidade);
    else if (nome.startsWith(procurado)) comecam.push(cidade);
    else if (nome.includes(procurado)) contem.push(cidade);
  }

  return [...iguais, ...comecam, ...contem].slice(0, limite);
}

/**
 * Grafia oficial do que foi digitado, quando bate com um município: "sao paulo" vira
 * "São Paulo". Homônimos têm a mesma grafia, então a UF não importa aqui.
 */
export function nomeOficialDaCidade(cidades: readonly Cidade[], digitado: string): string | null {
  const procurado = normalizeForSearch(digitado);
  if (!procurado) return null;
  return cidades.find((cidade) => normalizeForSearch(cidade.nome) === procurado)?.nome ?? null;
}
