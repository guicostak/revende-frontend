import { describe, expect, it } from 'vitest';
import { ROUTES } from './routes';

describe('ROUTES.search', () => {
  it('sem filtro é a própria home, para não existirem duas URLs do mesmo resultado', () => {
    expect(ROUTES.search({})).toBe('/');
    expect(ROUTES.search({ query: '  ', city: '' })).toBe('/');
  });

  it('monta busca e cidade com os nomes de parâmetro da vitrine', () => {
    expect(ROUTES.search({ query: 'rock', city: 'São Paulo' })).toBe(
      '/?q=rock&cidade=S%C3%A3o+Paulo',
    );
  });

  it('apara espaços e omite o filtro vazio', () => {
    expect(ROUTES.search({ query: ' rock ' })).toBe('/?q=rock');
    expect(ROUTES.search({ city: 'Recife' })).toBe('/?cidade=Recife');
  });
});
