import { describe, expect, it } from 'vitest';
import { descricaoDaCategoria, fotoDaCategoria } from './apresentacao';

const LISTA_ATUAL = ['shows', 'festivais', 'esportes', 'festas', 'teatro', 'stand-up', 'infantil'];

describe('apresentação da categoria', () => {
  it('tem foto e frase para cada categoria da lista curada', () => {
    for (const slug of LISTA_ATUAL) {
      expect(fotoDaCategoria(slug)).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);
      expect(descricaoDaCategoria(slug)).toBeTruthy();
    }
  });

  it('categoria nova fica sem foto e sem frase, para o cartão usar o fundo da marca', () => {
    expect(fotoDaCategoria('categoria-nova')).toBeNull();
    expect(descricaoDaCategoria('categoria-nova')).toBeNull();
  });
});
