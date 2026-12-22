/** Município brasileiro, na forma enxuta que o front usa (origem: IBGE). */
export interface Cidade {
  /** Código IBGE do município (7 dígitos). */
  id: number;
  nome: string;
  /** Sigla da UF: "SP", "RJ". Desfaz os 232 nomes que se repetem entre estados. */
  uf: string;
}

/** Ponto em graus decimais, como o navegador entrega (`GeolocationCoordinates`). */
export interface Coordenadas {
  latitude: number;
  longitude: number;
}
