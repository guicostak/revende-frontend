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
  const primeiraVisita = { cidadeNaUrl: false, preferencia: null, localizacaoJaPedida: false, permissao: 'prompt' as const };

  it('na primeira visita, detecta', () => {
    expect(acaoAoAbrir(primeiraVisita)).toEqual({ tipo: 'detectar' });
  });

  it('respeita a cidade que já está na URL', () => {
    expect(acaoAoAbrir({ ...primeiraVisita, cidadeNaUrl: true })).toEqual({ tipo: 'nada' });
  });

  it('usa a escolha guardada antes da localização, e "todas" também é escolha', () => {
    expect(acaoAoAbrir({ ...primeiraVisita, preferencia: 'Recife' })).toEqual({
      tipo: 'aplicar-preferencia',
      cidade: 'Recife',
    });
    expect(acaoAoAbrir({ ...primeiraVisita, preferencia: '' })).toEqual({ tipo: 'nada' });
  });

  it('não pergunta de novo a quem já foi perguntado nem a quem negou', () => {
    expect(acaoAoAbrir({ ...primeiraVisita, localizacaoJaPedida: true })).toEqual({ tipo: 'nada' });
    expect(acaoAoAbrir({ ...primeiraVisita, permissao: 'denied' })).toEqual({ tipo: 'nada' });
  });

  it('com a permissão já dada, detecta sem perguntar', () => {
    expect(acaoAoAbrir({ ...primeiraVisita, localizacaoJaPedida: true, permissao: 'granted' })).toEqual({
      tipo: 'detectar',
    });
  });
});
