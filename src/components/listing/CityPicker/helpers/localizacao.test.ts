import { describe, expect, it } from 'vitest';
import { acaoAoAbrir, cidadeComIngressos } from './localizacao';

describe('cidadeComIngressos', () => {
  it('acha a cidade dos anúncios sem ligar para acento e caixa', () => {
    expect(cidadeComIngressos(['Rio de Janeiro', 'São Paulo'], 'sao paulo')).toBe('São Paulo');
  });

  it('devolve nulo onde ninguém vende', () => {
    expect(cidadeComIngressos(['São Paulo'], 'Osasco')).toBeNull();
  });
});

describe('acaoAoAbrir', () => {
  const primeiraVisita = { cidadeNaUrl: false, preferencia: null };

  it('na primeira visita, não faz nada: a cidade fica a critério da pessoa', () => {
    expect(acaoAoAbrir(primeiraVisita)).toEqual({ tipo: 'nada' });
  });

  it('respeita a cidade que já está na URL', () => {
    expect(acaoAoAbrir({ cidadeNaUrl: true, preferencia: 'Recife' })).toEqual({ tipo: 'nada' });
  });

  it('aplica a escolha guardada, e "todas" também é escolha', () => {
    expect(acaoAoAbrir({ ...primeiraVisita, preferencia: 'Recife' })).toEqual({
      tipo: 'aplicar-preferencia',
      cidade: 'Recife',
    });
    expect(acaoAoAbrir({ ...primeiraVisita, preferencia: '' })).toEqual({ tipo: 'nada' });
  });
});
