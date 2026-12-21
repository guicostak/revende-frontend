import { describe, expect, it } from 'vitest';
import { makeEvent, makeListing } from '@/test/factories';
import { citiesWithListings, filterCities } from './cities';

describe('citiesWithListings', () => {
  it('lista cada cidade com anúncio ativo uma vez, em ordem alfabética', () => {
    const listings = [
      makeListing({ id: 1, event: makeEvent({ city: 'São Paulo' }) }),
      makeListing({ id: 2, event: makeEvent({ city: 'Belo Horizonte' }) }),
      makeListing({ id: 3, event: makeEvent({ city: 'sao paulo' }) }),
      makeListing({ id: 4, event: makeEvent({ city: 'Recife' }), status: 'VENDIDO' }),
    ];
    expect(citiesWithListings(listings)).toEqual(['Belo Horizonte', 'São Paulo']);
  });
});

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
