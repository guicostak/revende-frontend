import { describe, expect, it } from 'vitest';
import { normalizeForSearch } from './text';

describe('normalizeForSearch', () => {
  it('ignora acento, caixa e espaço nas pontas', () => {
    expect(normalizeForSearch('  São PAULO ')).toBe('sao paulo');
  });

  it('mantém apóstrofo e hífen, que fazem parte do nome', () => {
    expect(normalizeForSearch("Alta Floresta D'Oeste")).toBe("alta floresta d'oeste");
    expect(normalizeForSearch('Embu-Guaçu')).toBe('embu-guacu');
  });
});
