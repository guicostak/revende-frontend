import { describe, expect, it } from 'vitest';
import type { Cidade } from '@/types';
import { cidadeParaEnvio } from './cidadeParaEnvio';

const CIDADES: Cidade[] = [
  { id: 3550308, nome: 'São Paulo', uf: 'SP' },
  { id: 3304557, nome: 'Rio de Janeiro', uf: 'RJ' },
];

describe('cidadeParaEnvio', () => {
  it('envia a grafia oficial do município', () => {
    expect(cidadeParaEnvio(CIDADES, 'sao paulo')).toBe('São Paulo');
  });

  it('recusa o que não é município', () => {
    expect(cidadeParaEnvio(CIDADES, 'Sampa')).toBeNull();
  });

  it('sem a lista, envia o texto digitado', () => {
    expect(cidadeParaEnvio(null, '  Sampa ')).toBe('Sampa');
    expect(cidadeParaEnvio(null, '   ')).toBeNull();
  });
});
