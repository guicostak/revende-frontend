/**
 * Minúsculas e sem acento: "São Paulo" e "sao paulo" viram a mesma chave de busca. No
 * celular quase ninguém digita acento, então toda busca por texto passa por aqui.
 */
export function normalizeForSearch(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}
