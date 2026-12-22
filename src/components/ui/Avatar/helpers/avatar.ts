/** Quantidade de cores de fundo do avatar — `--color-avatar-1…6` no `globals.css`. */
export const AVATAR_TONES = 6;

/**
 * Letra que representa a pessoa quando ela não tem foto: a primeira letra do nome, em
 * maiúscula. Pula o que não é letra — nome que começa com aspas, emoji ou `<` não vira
 * avatar com símbolo. Sem nenhuma letra, `?`.
 */
export function avatarInitial(name: string): string {
  const letter = name.match(/\p{L}/u)?.[0];
  return letter ? letter.toLocaleUpperCase('pt-BR') : '?';
}

/**
 * Cor do avatar, de 0 a `AVATAR_TONES - 1`. Sai do nome, então a mesma pessoa tem
 * sempre a mesma cor, em toda tela e a cada visita — sem sortear e sem guardar nada.
 * Ignora caixa e espaços das pontas, que não mudam quem é a pessoa.
 */
export function avatarTone(name: string): number {
  let hash = 0;
  for (const char of name.trim().toLocaleLowerCase('pt-BR')) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return hash % AVATAR_TONES;
}
