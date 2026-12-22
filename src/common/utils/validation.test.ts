import { describe, expect, it } from 'vitest';
import { isValidEmail, safeRedirectPath, utf8Length } from './validation';

describe('isValidEmail', () => {
  it.each(['ana@exemplo.com', ' ana@exemplo.com.br '])('aceita %s', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(['', 'ana', 'ana@', 'ana@exemplo', 'ana @exemplo.com'])('recusa "%s"', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});

describe('safeRedirectPath', () => {
  it.each(['/meus-anuncios', '/evento/12?x=1'])('aceita página do site: %s', (path) => {
    expect(safeRedirectPath(path)).toBe(path);
  });

  it.each(['//outro.site', '/\\outro.site', 'https://outro.site', 'javascript:alert(1)', '', null, undefined])(
    'recusa o que levaria para fora: %s',
    (path) => {
      expect(safeRedirectPath(path)).toBeNull();
    },
  );
});

describe('utf8Length', () => {
  it('conta bytes, não caracteres', () => {
    expect(utf8Length('abc')).toBe(3);
    expect(utf8Length('é')).toBe(2);
    expect(utf8Length('🎟')).toBe(4);
  });
});
