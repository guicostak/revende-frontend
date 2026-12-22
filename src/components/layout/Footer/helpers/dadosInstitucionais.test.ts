import { describe, expect, it } from 'vitest';
import { mostrarDadosInstitucionais } from './dadosInstitucionais';

describe('mostrarDadosInstitucionais', () => {
  it('dado real aparece em qualquer ambiente', () => {
    expect(mostrarDadosInstitucionais(false, 'production')).toBe(true);
  });

  it('dado de exemplo aparece no desenvolvimento e some em produção', () => {
    expect(mostrarDadosInstitucionais(true, 'development')).toBe(true);
    expect(mostrarDadosInstitucionais(true, 'production')).toBe(false);
  });
});
