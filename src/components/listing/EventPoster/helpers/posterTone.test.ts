import { describe, expect, it } from 'vitest';
import { posterTone } from './posterTone';

describe('posterTone', () => {
  it('escolhe pela categoria, ignorando acento e caixa', () => {
    expect(posterTone('Festival', 1)).toBe('wine');
    expect(posterTone('Show', 1)).toBe('wine');
    expect(posterTone('COMÉDIA', 1)).toBe('ink');
    expect(posterTone('Teatro musical', 1)).toBe('ink');
    expect(posterTone('Concerto', 1)).toBe('plum');
  });

  it('sem categoria conhecida, varia pelo id e é estável para o mesmo evento', () => {
    const tones = [0, 1, 2].map((id) => posterTone(undefined, id));
    expect(new Set(tones).size).toBe(3);
    expect(posterTone('Esporte', 7)).toBe(posterTone(undefined, 7));
  });
});
