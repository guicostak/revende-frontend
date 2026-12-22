export type PosterTone = 'wine' | 'ink' | 'plum';

/** Minúsculas e sem acento, para "Comédia" e "comedia" caírem no mesmo tom. */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

// A categoria é texto livre de quem cadastra o evento: casa por palavra, não por igualdade.
// A primeira que casar vence — palco vem antes de música, para "Teatro musical" ser teatro.
const TONE_BY_KEYWORD: [string, PosterTone][] = [
  ['teatro', 'ink'],
  ['comedia', 'ink'],
  ['stand', 'ink'],
  ['festival', 'wine'],
  ['show', 'wine'],
  ['music', 'wine'],
  ['festa', 'plum'],
  ['concerto', 'plum'],
  ['balada', 'plum'],
];

const FALLBACK_TONES: PosterTone[] = ['wine', 'ink', 'plum'];

/**
 * Cor do pôster sem foto. Pela categoria quando ela diz algo; senão pelo id, para a
 * grade variar sem sortear — o mesmo evento tem sempre a mesma cor.
 */
export function posterTone(category: string | undefined, eventId: number): PosterTone {
  const wanted = category ? normalize(category) : '';
  const match = TONE_BY_KEYWORD.find(([keyword]) => wanted.includes(keyword));
  if (match) return match[1];
  return FALLBACK_TONES[Math.abs(eventId) % FALLBACK_TONES.length];
}
