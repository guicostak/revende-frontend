import { describe, expect, it } from 'vitest';
import { tituloDaVitrine } from './tituloDaVitrine';

describe('tituloDaVitrine', () => {
  it('sem filtro, mostra tudo', () => {
    expect(tituloDaVitrine({ query: '', city: '' })).toBe('Todos os eventos');
  });

  it('diz a cidade', () => {
    expect(tituloDaVitrine({ query: '', city: 'Recife' })).toBe('Ingressos à venda em Recife');
  });

  it('diz a categoria, com e sem cidade', () => {
    expect(tituloDaVitrine({ query: '', city: '', categoria: 'Shows' })).toBe('Shows à venda');
    expect(tituloDaVitrine({ query: '', city: 'Recife', categoria: 'Teatro' })).toBe('Teatro à venda em Recife');
  });

  it('a busca por texto manda no título', () => {
    expect(tituloDaVitrine({ query: 'rock', city: 'Recife', categoria: 'Shows' })).toBe('Resultados para "rock" em Recife');
  });
});
