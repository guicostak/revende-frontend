import { NextResponse } from 'next/server';
import { estaNoBrasil, maisProximo } from '@/common/utils';
import { localidadeService, type CidadeComCoordenadas } from '@/services';
import type { Cidade } from '@/types';

const UM_DIA_EM_MS = 86_400_000;

/*
 * Município de um ponto, para a vitrine abrir na cidade de quem compra.
 *
 * A conta é feita aqui, contra a base pública de coordenadas, e não num serviço de mapas:
 * a localização da pessoa não sai do nosso servidor e não é gravada nem registrada.
 */
let memoria: { cidades: CidadeComCoordenadas[]; expiraEm: number } | null = null;

export const dynamic = 'force-dynamic';

const SEM_CACHE = { 'Cache-Control': 'no-store' };

function lerPonto(corpo: unknown) {
  if (typeof corpo !== 'object' || corpo === null) return null;
  const { latitude, longitude } = corpo as Record<string, unknown>;
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return null;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude };
}

export async function POST(request: Request) {
  const ponto = lerPonto(await request.json().catch(() => null));
  if (!ponto) {
    return NextResponse.json({ message: 'Informe latitude e longitude.' }, { status: 400, headers: SEM_CACHE });
  }
  if (!estaNoBrasil(ponto)) {
    return NextResponse.json({ message: 'Fora do Brasil.' }, { status: 404, headers: SEM_CACHE });
  }

  try {
    if (!memoria || memoria.expiraEm < Date.now()) {
      memoria = { cidades: await localidadeService.cidadesComCoordenadas(), expiraEm: Date.now() + UM_DIA_EM_MS };
    }
  } catch {
    return NextResponse.json(
      { message: 'Não foi possível descobrir sua cidade.' },
      { status: 502, headers: SEM_CACHE },
    );
  }

  const encontrada = maisProximo(memoria.cidades, ponto);
  if (!encontrada) {
    return NextResponse.json({ message: 'Não foi possível descobrir sua cidade.' }, { status: 404, headers: SEM_CACHE });
  }
  const cidade: Cidade = { id: encontrada.id, nome: encontrada.nome, uf: encontrada.uf };
  return NextResponse.json(cidade, { headers: SEM_CACHE });
}
