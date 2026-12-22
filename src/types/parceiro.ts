/**
 * Plataforma que emitiu o ingresso (Sympla, Eventim...), da lista do backend
 * (`GET /api/parceiros`). É onde o ingresso troca de titular depois da venda.
 * Na tela, "Ingresso emitido pela Sympla" — nunca "parceira".
 */
export interface Parceiro {
  /** Identidade pública: é o que vai para a API. */
  slug: string;
  nome: string;
}
