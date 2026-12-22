import type { EventDto } from '@/types';

/**
 * Por que não dá para anunciar no evento escolhido, ou `null` se dá. Dito antes do envio:
 * a API recusaria do mesmo jeito (409), mas depois de a pessoa preencher tudo.
 */
export function motivoParaNaoAnunciar(evento: EventDto | undefined): string | null {
  if (!evento || evento.aceitaAnuncio !== false) return null;
  if (!evento.parceiro) {
    return 'Este evento ainda não tem a plataforma do ingresso. Sem ela, não dá para anunciar.';
  }
  return `A troca de titular não está disponível para este evento na ${evento.parceiro.nome}, então não dá para anunciar.`;
}

/** A linha que diz onde o ingresso troca de titular, ou `undefined` se não há o que dizer. */
export function plataformaDoEvento(evento: EventDto | undefined): string | undefined {
  if (!evento?.parceiro || evento.aceitaAnuncio === false) return undefined;
  return `Ingresso emitido pela ${evento.parceiro.nome}. A troca de titular é feita lá, depois da venda.`;
}
