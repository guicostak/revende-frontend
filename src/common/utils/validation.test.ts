import { describe, expect, it } from 'vitest';
import { isValidEmail } from './validation';

describe('isValidEmail', () => {
  it.each(['ana@exemplo.com', ' ana@exemplo.com.br '])('aceita %s', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(['', 'ana', 'ana@', 'ana@exemplo', 'ana @exemplo.com'])('recusa "%s"', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});
