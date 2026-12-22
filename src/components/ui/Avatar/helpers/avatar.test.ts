import { describe, expect, it } from 'vitest';
import { AVATAR_TONES, avatarInitial, avatarTone } from './avatar';

describe('avatarInitial', () => {
  it.each([
    ['Lucas Martins', 'L'],
    ['ana paula', 'A'],
    ['Érica Souza', 'É'],
    ['  Ñandú', 'Ñ'],
    ['<b>Zé</b>', 'B'],
    ['🎟️ Juliana', 'J'],
    ['"Bia"', 'B'],
  ])('%s → %s', (name, expected) => {
    expect(avatarInitial(name)).toBe(expected);
  });

  it('nome sem nenhuma letra vira interrogação', () => {
    expect(avatarInitial('123 🎟️')).toBe('?');
    expect(avatarInitial('')).toBe('?');
  });
});

describe('avatarTone', () => {
  it('a mesma pessoa tem sempre a mesma cor, sem importar caixa e espaços', () => {
    expect(avatarTone('Bruno Teixeira')).toBe(avatarTone('  bruno teixeira '));
  });

  it('fica dentro da paleta e usa mais de uma cor', () => {
    const nomes = ['Ana', 'Bruno', 'Camila', 'Davi', 'Elisa', 'Felipe', 'Gabi', 'Heitor', 'Iara', 'João'];
    const tons = nomes.map(avatarTone);

    expect(tons.every((tom) => tom >= 0 && tom < AVATAR_TONES)).toBe(true);
    expect(new Set(tons).size).toBeGreaterThan(2);
  });
});
