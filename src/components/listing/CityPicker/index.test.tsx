import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cidade, Coordenadas } from '@/types';

const replace = vi.fn();
const push = vi.fn();
let parametros = new URLSearchParams();
let caminho = '/';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push }),
  usePathname: () => caminho,
  useSearchParams: () => parametros,
}));

const cidadesComAnuncio = vi.fn<() => Promise<string[]>>();
const cidadeMaisProxima = vi.fn<(ponto: Coordenadas) => Promise<Cidade>>();
vi.mock('@/services', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services')>();
  return {
    ...actual,
    listingService: { ...actual.listingService, cities: () => cidadesComAnuncio() },
    localidadeService: { ...actual.localidadeService, cidadeMaisProxima: (p: Coordenadas) => cidadeMaisProxima(p) },
  };
});

const NA_PAULISTA = { coords: { latitude: -23.5614, longitude: -46.6559 } };

/** Simula o navegador: permissão no estado dado e, se pedida, a posição ou a recusa. */
function simularLocalizacao(permissao: PermissionState, resposta: 'posicao' | 'negou') {
  const getCurrentPosition = vi.fn((sucesso: PositionCallback, falha?: PositionErrorCallback | null) => {
    if (resposta === 'posicao') sucesso(NA_PAULISTA as GeolocationPosition);
    else falha?.({ code: 1, PERMISSION_DENIED: 1 } as GeolocationPositionError);
  });
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });
  Object.defineProperty(navigator, 'permissions', {
    configurable: true,
    value: { query: vi.fn().mockResolvedValue({ state: permissao }) },
  });
  return getCurrentPosition;
}

async function renderizar() {
  // O módulo guarda se a preferência já foi aplicada neste carregamento: cada teste é um
  // carregamento novo.
  vi.resetModules();
  const { CityPicker } = await import('.');
  render(<CityPicker />);
}

describe('CityPicker', () => {
  beforeEach(() => {
    localStorage.clear();
    parametros = new URLSearchParams();
    caminho = '/';
    cidadesComAnuncio.mockResolvedValue(['Rio de Janeiro', 'São Paulo']);
    cidadeMaisProxima.mockResolvedValue({ id: 3550308, nome: 'São Paulo', uf: 'SP' });
  });

  afterEach(() => vi.clearAllMocks());

  it('na primeira visita, não pede a localização sozinho', async () => {
    const getCurrentPosition = simularLocalizacao('granted', 'posicao');
    await renderizar();

    expect(await screen.findByRole('button', { name: 'Cidade: Todas as cidades' })).toBeInTheDocument();
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it('pelo botão, abre a vitrine na cidade de quem compra', async () => {
    simularLocalizacao('prompt', 'posicao');
    await renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Cidade: Todas as cidades' }));
    await userEvent.click(screen.getByRole('button', { name: 'Usar minha localização' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/?cidade=S%C3%A3o+Paulo', { scroll: false }));
    expect(cidadeMaisProxima).toHaveBeenCalledWith({ latitude: -23.5614, longitude: -46.6559 });
    expect(localStorage.getItem('revende_cidade')).toBe('São Paulo');
  });

  it('pelo botão, onde ninguém vende, avisa e continua mostrando tudo', async () => {
    cidadeMaisProxima.mockResolvedValue({ id: 3534401, nome: 'Osasco', uf: 'SP' });
    simularLocalizacao('prompt', 'posicao');
    await renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Cidade: Todas as cidades' }));
    await userEvent.click(screen.getByRole('button', { name: 'Usar minha localização' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Ainda não há ingressos à venda em Osasco');
    expect(push).not.toHaveBeenCalled();
  });

  it('aplica a cidade escolhida numa visita anterior', async () => {
    localStorage.setItem('revende_cidade', 'Rio de Janeiro');
    simularLocalizacao('prompt', 'posicao');
    await renderizar();

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/?cidade=Rio+de+Janeiro', { scroll: false }));
    expect(cidadeMaisProxima).not.toHaveBeenCalled();
  });

  it('fora da home, mostra a cidade guardada e não desvia a pessoa', async () => {
    caminho = '/evento/9001';
    localStorage.setItem('revende_cidade', 'Rio de Janeiro');
    const getCurrentPosition = simularLocalizacao('granted', 'posicao');
    await renderizar();

    expect(await screen.findByRole('button', { name: 'Cidade: Rio de Janeiro' })).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it('com a localização bloqueada, explica e deixa escolher na lista', async () => {
    simularLocalizacao('denied', 'negou');
    await renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Cidade: Todas as cidades' }));
    await userEvent.click(screen.getByRole('button', { name: 'Usar minha localização' }));

    expect(await screen.findByRole('status')).toHaveTextContent('A localização está bloqueada no navegador');
    expect(await screen.findByRole('button', { name: 'São Paulo' })).toBeInTheDocument();
  });
});
