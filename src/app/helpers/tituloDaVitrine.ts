interface FiltrosDaVitrine {
  query: string;
  city: string;
  /** Nome da categoria filtrada ("Shows"), não o slug. */
  categoria?: string;
}

/** Título da vitrine: diz o que está sendo mostrado — busca, categoria e cidade. */
export function tituloDaVitrine({ query, city, categoria }: FiltrosDaVitrine): string {
  if (query) return city ? `Resultados para "${query}" em ${city}` : `Resultados para "${query}"`;
  if (categoria) return city ? `${categoria} à venda em ${city}` : `${categoria} à venda`;
  if (city) return `Ingressos à venda em ${city}`;
  return 'Todos os eventos';
}
