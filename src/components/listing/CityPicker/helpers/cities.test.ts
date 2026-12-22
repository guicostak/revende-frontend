import { describe, expect, it } from 'vitest';
import { filterCities } from './cities';

describe('filterCities', () => {
  const cities = ['Belo Horizonte', 'Porto Alegre', 'São Paulo'];

  it('devolve tudo sem termo', () => {
    expect(filterCities(cities, '  ')).toEqual(cities);
  });

  it('ignora acento e caixa, em qualquer parte do nome', () => {
    expect(filterCities(cities, 'SAO')).toEqual(['São Paulo']);
    expect(filterCities(cities, 'alegre')).toEqual(['Porto Alegre']);
  });
});
