import { describe, expect, it } from 'vitest';
import type { Cidade } from '@/types';
import { buscarCidades, nomeOficialDaCidade } from './cidades';

const CIDADES: Cidade[] = [
  { id: 1, nome: 'Bom Jesus', uf: 'PB' },
  { id: 2, nome: 'Bom Jesus', uf: 'PI' },
  { id: 3, nome: 'Campinas', uf: 'SP' },
  { id: 4, nome: 'Campinas do Sul', uf: 'RS' },
  { id: 5, nome: 'Lagoa de São Paulo', uf: 'MG' },
  { id: 6, nome: 'São Paulo', uf: 'SP' },
  { id: 7, nome: 'São Paulo do Potengi', uf: 'RN' },
];

describe('buscarCidades', () => {
  it('não sugere nada com menos de duas letras', () => {
    expect(buscarCidades(CIDADES, 's')).toEqual([]);
    expect(buscarCidades(CIDADES, '  ')).toEqual([]);
  });

  it('acha sem acento e sem caixa, e põe nome igual antes de começo e de meio', () => {
    expect(buscarCidades(CIDADES, 'SAO PAULO').map((cidade) => cidade.id)).toEqual([6, 7, 5]);
  });

  it('traz os homônimos de estados diferentes', () => {
    expect(buscarCidades(CIDADES, 'bom jesus').map((cidade) => cidade.uf)).toEqual(['PB', 'PI']);
  });

  it('respeita o limite de sugestões', () => {
    expect(buscarCidades(CIDADES, 'ca', 1)).toHaveLength(1);
  });
});

describe('nomeOficialDaCidade', () => {
  it('troca o digitado pela grafia oficial', () => {
    expect(nomeOficialDaCidade(CIDADES, ' sao paulo ')).toBe('São Paulo');
  });

  it('devolve nulo quando não é um município', () => {
    expect(nomeOficialDaCidade(CIDADES, 'Sampa')).toBeNull();
    expect(nomeOficialDaCidade(CIDADES, '')).toBeNull();
  });
});
