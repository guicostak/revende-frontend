import { describe, expect, it } from 'vitest';
import { paraCidades, paraCidadesComCoordenadas } from './localidadeService';

describe('paraCidades', () => {
  it('fica só com id, nome e UF, em ordem alfabética do português', () => {
    const cidades = paraCidades([
      { 'municipio-id': 3550308, 'municipio-nome': 'São Paulo', 'UF-sigla': 'SP' },
      { 'municipio-id': 2700300, 'municipio-nome': 'Arapiraca', 'UF-sigla': 'AL' },
      { 'municipio-id': 1500107, 'municipio-nome': 'Abaetetuba', 'UF-sigla': 'PA' },
      { 'municipio-id': 2900108, 'municipio-nome': 'Água Fria', 'UF-sigla': 'BA' },
    ]);

    expect(cidades.map((cidade) => cidade.nome)).toEqual(['Abaetetuba', 'Água Fria', 'Arapiraca', 'São Paulo']);
    expect(cidades[3]).toEqual({ id: 3550308, nome: 'São Paulo', uf: 'SP' });
  });

  it('desempata homônimos pela UF', () => {
    const cidades = paraCidades([
      { 'municipio-id': 2201903, 'municipio-nome': 'Bom Jesus', 'UF-sigla': 'PI' },
      { 'municipio-id': 2501906, 'municipio-nome': 'Bom Jesus', 'UF-sigla': 'PB' },
    ]);

    expect(cidades.map((cidade) => cidade.uf)).toEqual(['PB', 'PI']);
  });
});

describe('paraCidadesComCoordenadas', () => {
  it('troca o código da UF pela sigla e mantém as coordenadas', () => {
    expect(
      paraCidadesComCoordenadas([
        { codigo_ibge: 3550308, nome: 'São Paulo', latitude: -23.5329, longitude: -46.6395, codigo_uf: 35 },
      ]),
    ).toEqual([{ id: 3550308, nome: 'São Paulo', uf: 'SP', latitude: -23.5329, longitude: -46.6395 }]);
  });
});
