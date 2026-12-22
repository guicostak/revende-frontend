import { describe, expect, it } from 'vitest';
import { distanciaEmKm, estaNoBrasil, maisProximo } from './geo';

const SAO_PAULO = { latitude: -23.5329, longitude: -46.6395 };
const RIO = { latitude: -22.9035, longitude: -43.2096 };

describe('distanciaEmKm', () => {
  it('mede São Paulo–Rio em torno de 360 km', () => {
    expect(distanciaEmKm(SAO_PAULO, RIO)).toBeGreaterThan(350);
    expect(distanciaEmKm(SAO_PAULO, RIO)).toBeLessThan(370);
  });
});

describe('maisProximo', () => {
  it('acha o ponto mais perto', () => {
    const naPaulista = { latitude: -23.5614, longitude: -46.6559 };
    expect(maisProximo([{ ...RIO, id: 'rio' }, { ...SAO_PAULO, id: 'sp' }], naPaulista)?.id).toBe('sp');
  });

  it('devolve nulo sem itens', () => {
    expect(maisProximo([], SAO_PAULO)).toBeNull();
  });
});

describe('estaNoBrasil', () => {
  it('aceita capitais dos extremos e recusa fora do país', () => {
    expect(estaNoBrasil({ latitude: 2.8235, longitude: -60.6758 })).toBe(true); // Boa Vista
    expect(estaNoBrasil({ latitude: -30.0318, longitude: -51.2065 })).toBe(true); // Porto Alegre
    expect(estaNoBrasil({ latitude: 38.7223, longitude: -9.1393 })).toBe(false); // Lisboa
  });
});
