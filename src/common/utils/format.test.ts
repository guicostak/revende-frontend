import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  dataDoEvento,
  daysUntil,
  discountPercent,
  eventProximityLabel,
  firstName,
  formatBRL,
  posterDate,
  quantityLabel,
  toIsoDate,
} from './format';

/** O separador que o ICU usa em "R$ 120,00" varia entre versões do Node. */
const normalize = (value: string) => value.replace(/\s/g, ' ');

describe('formatBRL', () => {
  it('formata como moeda brasileira', () => {
    expect(normalize(formatBRL(120))).toBe('R$ 120,00');
    expect(normalize(formatBRL(1234.5))).toBe('R$ 1.234,50');
  });

  it('formata zero sem cair em string vazia', () => {
    expect(normalize(formatBRL(0))).toBe('R$ 0,00');
  });
});

describe('discountPercent', () => {
  it('calcula o desconto arredondado', () => {
    expect(discountPercent(320, 180)).toBe(44);
    expect(discountPercent(100, 50)).toBe(50);
  });

  it('devolve 0 quando o preço não é menor que o original', () => {
    expect(discountPercent(100, 100)).toBe(0);
    expect(discountPercent(100, 150)).toBe(0);
  });

  it('devolve 0 com original inválido, em vez de dividir por zero', () => {
    expect(discountPercent(0, 50)).toBe(0);
    expect(discountPercent(-10, 5)).toBe(0);
  });
});

describe('quantityLabel', () => {
  // Escassez sai do estoque real: docs/negocio/urgencia-honesta.md
  it('trata o último ingresso como caso próprio', () => {
    expect(quantityLabel(1)).toBe('Último ingresso');
  });

  it('pluraliza a partir de dois', () => {
    expect(quantityLabel(2)).toBe('2 ingressos');
    expect(quantityLabel(10)).toBe('10 ingressos');
  });
});

describe('daysUntil e eventProximityLabel', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Fixa o relógio num instante com fuso, para o teste não depender do fuso do runner. */
  const freezeAt = (iso: string) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(iso));
  };

  it('conta dias inteiros, ignorando a hora do dia', () => {
    freezeAt('2026-03-10T23:00:00-03:00');
    // 1h de distância no relógio, mas o evento é no dia seguinte.
    expect(daysUntil('2026-03-11T00:00:00-03:00')).toBe(1);
  });

  it('conta o dia em Brasília, não em UTC', () => {
    freezeAt('2026-03-10T12:00:00-03:00');
    // 00:30 UTC do dia 11 é 21:30 do dia 10 em Brasília: o show é hoje.
    expect(daysUntil('2026-03-11T00:30:00Z')).toBe(0);
    expect(eventProximityLabel('2026-03-11T00:30:00Z')).toBe('Hoje');
  });

  it('devolve negativo para evento que já passou', () => {
    freezeAt('2026-03-10T10:00:00-03:00');
    expect(daysUntil('2026-03-08T10:00:00-03:00')).toBe(-2);
  });

  it('rotula hoje, amanhã e a semana', () => {
    freezeAt('2026-03-10T10:00:00-03:00');
    expect(eventProximityLabel('2026-03-10T22:00:00-03:00')).toBe('Hoje');
    expect(eventProximityLabel('2026-03-11T22:00:00-03:00')).toBe('Amanhã');
    expect(eventProximityLabel('2026-03-15T22:00:00-03:00')).toBe('Faltam 5 dias');
    expect(eventProximityLabel('2026-03-17T22:00:00-03:00')).toBe('Faltam 7 dias');
  });

  it('não inventa urgência fora da janela de 7 dias', () => {
    freezeAt('2026-03-10T10:00:00-03:00');
    expect(eventProximityLabel('2026-03-18T22:00:00-03:00')).toBeNull();
    expect(eventProximityLabel('2026-06-01T22:00:00-03:00')).toBeNull();
  });

  it('não rotula evento que já passou', () => {
    freezeAt('2026-03-10T10:00:00-03:00');
    expect(eventProximityLabel('2026-03-09T22:00:00-03:00')).toBeNull();
  });
});

describe('firstName', () => {
  it('extrai o primeiro nome', () => {
    expect(firstName('Marina Alves Souza')).toBe('Marina');
  });

  it('lida com nome único e com espaços sobrando', () => {
    expect(firstName('Marina')).toBe('Marina');
    expect(firstName('  Marina Alves  ')).toBe('Marina');
  });
});

describe('toIsoDate', () => {
  it('converte o datetime-local do formulário para ISO', () => {
    expect(toIsoDate('2026-03-10T20:00')).toBe(new Date('2026-03-10T20:00').toISOString());
  });
});

describe('posterDate', () => {
  it('separa dia com dois dígitos e mês curto sem ponto', () => {
    expect(posterDate('2026-01-04T20:00:00-03:00')).toEqual({ day: '04', month: 'jan' });
  });
});

describe('dataDoEvento', () => {
  it('dia da semana, data curta e hora cheia, no horário de Brasília', () => {
    // 00:00 UTC de domingo = 21h de sábado em Brasília.
    expect(dataDoEvento('2027-05-02T00:00:00Z')).toBe('Sáb, 1 mai 2027 · 21h');
  });

  it('mostra os minutos quando não é hora cheia', () => {
    expect(dataDoEvento('2027-02-06T22:30:00Z')).toBe('Sáb, 6 fev 2027 · 19h30');
  });
});
