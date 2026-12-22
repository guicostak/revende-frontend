import { describe, expect, it } from 'vitest';
import type { EventDto } from '@/types';
import { motivoParaNaoAnunciar, plataformaDoEvento } from './plataformaDoEvento';

const EVENTO: EventDto = {
  id: 1,
  name: 'Festival Maré Alta',
  date: '2026-12-31T17:00:00Z',
  venue: 'Parque Ibirapuera',
  city: 'São Paulo',
  parceiro: { slug: 'sympla', nome: 'Sympla' },
  aceitaAnuncio: true,
};

describe('motivoParaNaoAnunciar', () => {
  it('não tem motivo quando nenhum evento foi escolhido ou o evento aceita anúncio', () => {
    expect(motivoParaNaoAnunciar(undefined)).toBeNull();
    expect(motivoParaNaoAnunciar(EVENTO)).toBeNull();
  });

  it('não bloqueia quando a API ainda não diz se aceita', () => {
    expect(motivoParaNaoAnunciar({ ...EVENTO, aceitaAnuncio: undefined })).toBeNull();
  });

  it('explica quando o evento não tem plataforma', () => {
    expect(motivoParaNaoAnunciar({ ...EVENTO, parceiro: undefined, aceitaAnuncio: false })).toBe(
      'Este evento ainda não tem a plataforma do ingresso. Sem ela, não dá para anunciar.',
    );
  });

  it('nomeia a plataforma quando a troca não está disponível nela', () => {
    expect(motivoParaNaoAnunciar({ ...EVENTO, aceitaAnuncio: false })).toContain('na Sympla');
  });
});

describe('plataformaDoEvento', () => {
  it('diz onde o ingresso troca de titular', () => {
    expect(plataformaDoEvento(EVENTO)).toBe(
      'Ingresso emitido pela Sympla. A troca de titular é feita lá, depois da venda.',
    );
  });

  it('fica em silêncio sem plataforma ou quando o evento não aceita anúncio', () => {
    expect(plataformaDoEvento(undefined)).toBeUndefined();
    expect(plataformaDoEvento({ ...EVENTO, parceiro: undefined })).toBeUndefined();
    expect(plataformaDoEvento({ ...EVENTO, aceitaAnuncio: false })).toBeUndefined();
  });
});
