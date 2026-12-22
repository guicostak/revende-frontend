import { normalizeForSearch } from "@/common/utils";

/**
 * A cidade detectada, na grafia em que aparece nos anúncios — ou `null` se ninguém vende
 * ingresso lá. É o que decide se a vitrine abre filtrada: filtro que dá vitrine vazia
 * na primeira visita é pior que filtro nenhum.
 */
export function cidadeComIngressos(
  cidadesComAnuncio: readonly string[],
  detectada: string,
): string | null {
  const procurada = normalizeForSearch(detectada);
  return (
    cidadesComAnuncio.find(
      (cidade) => normalizeForSearch(cidade) === procurada,
    ) ?? null
  );
}

interface SituacaoDaVisita {
  /** `?cidade=` já está na URL: alguém escolheu, por link ou pelo seletor. */
  cidadeNaUrl: boolean;
  /** Escolha guardada de outra visita; `''` é "todas as cidades", `null` é nunca escolheu. */
  preferencia: string | null;
}

export type AcaoAoAbrir =
  { tipo: "nada" } | { tipo: "aplicar-preferencia"; cidade: string };

/**
 * O que fazer quando a vitrine abre: o que está na URL vence, depois a escolha guardada.
 * A localização nunca é pedida sozinha — o pedido do navegador logo na chegada assustava
 * mais do que ajudava. Ela fica no botão "Usar minha localização", a critério da pessoa.
 */
export function acaoAoAbrir({
  cidadeNaUrl,
  preferencia,
}: SituacaoDaVisita): AcaoAoAbrir {
  if (cidadeNaUrl || !preferencia) return { tipo: "nada" };
  return { tipo: "aplicar-preferencia", cidade: preferencia };
}
