import { NextResponse } from 'next/server';
import { localidadeService } from '@/services';
import type { Cidade } from '@/types';

const DIA_EM_SEGUNDOS = 86_400;

/*
 * Lista de municípios do IBGE para o navegador, enxuta.
 *
 * A resposta original passa de 2 MB — acima do teto do cache de dados do Next — e não
 * deve ir inteira para o celular. A rota guarda a versão enxuta em memória por um dia e
 * pede à CDN que a mantenha por 30: município novo é raro.
 */
let memoria: { cidades: Cidade[]; expiraEm: number } | null = null;

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    if (!memoria || memoria.expiraEm < Date.now()) {
      memoria = { cidades: await localidadeService.cidadesDoIbge(), expiraEm: Date.now() + DIA_EM_SEGUNDOS * 1000 };
    }
    return NextResponse.json(memoria.cidades, {
      headers: {
        'Cache-Control': `public, max-age=${DIA_EM_SEGUNDOS}, s-maxage=${30 * DIA_EM_SEGUNDOS}, stale-while-revalidate=${DIA_EM_SEGUNDOS}`,
      },
    });
  } catch {
    // Sem lista, o campo de cidade continua aceitando texto: falhar aqui não trava ninguém.
    return NextResponse.json({ message: 'Não foi possível carregar as cidades.' }, { status: 502 });
  }
}
