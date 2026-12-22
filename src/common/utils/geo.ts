import type { Coordenadas } from '@/types';

const RAIO_DA_TERRA_KM = 6371;

const emRadianos = (graus: number) => (graus * Math.PI) / 180;

/** Distância em linha reta (haversine), em km. Sobra precisão para achar a cidade. */
export function distanciaEmKm(a: Coordenadas, b: Coordenadas): number {
  const dLat = emRadianos(b.latitude - a.latitude);
  const dLon = emRadianos(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(emRadianos(a.latitude)) * Math.cos(emRadianos(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_DA_TERRA_KM * Math.asin(Math.sqrt(h));
}

/** O item mais perto do ponto, ou `null` se a lista estiver vazia. */
export function maisProximo<T extends Coordenadas>(itens: readonly T[], ponto: Coordenadas): T | null {
  let melhor: T | null = null;
  let menor = Infinity;
  for (const item of itens) {
    const km = distanciaEmKm(item, ponto);
    if (km < menor) {
      menor = km;
      melhor = item;
    }
  }
  return melhor;
}

/**
 * Caixa que contém o Brasil, com folga. Fora dela, a pessoa não está no país e a "cidade
 * mais próxima" seria uma resposta errada.
 */
export function estaNoBrasil({ latitude, longitude }: Coordenadas): boolean {
  return latitude >= -34 && latitude <= 5.5 && longitude >= -74 && longitude <= -28.5;
}
