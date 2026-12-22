'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ROUTES, SEARCH_PARAMS } from '@/common/constants';
import { storage } from '@/common/utils';
import { STORAGE_KEYS } from '@/config';
import { useAsync } from '@/hooks';
import { listingService, localidadeService } from '@/services';
import { filterCities } from '../helpers/cities';
import { acaoAoAbrir, cidadeComIngressos } from '../helpers/localizacao';

type Origem = 'automatica' | 'pedido';

// A decisão (aplicar a escolha guardada ou detectar) acontece uma vez por carregamento do
// site, na primeira vez que a home abre: quem depois clica em "Ver todos os eventos" ou
// na logo quer ver tudo, não voltar para a cidade de novo.
let decisaoTomada = false;

/** Posição do navegador, sem alta precisão: para achar a cidade, a da rede basta. */
function posicaoAtual(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 10_000,
      maximumAge: 60 * 60 * 1000,
    }),
  );
}

/** `PERMISSION_DENIED` vale 1 pela especificação; o erro nem sempre é instância da classe. */
function foiNegada(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: unknown }).code === 1;
}

async function estadoDaPermissao(): Promise<PermissionState | null> {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state;
  } catch {
    return null;
  }
}

/**
 * Cidade da vitrine, no header.
 *
 * Na primeira visita à home pede a localização do navegador e, se houver ingresso à venda
 * na cidade da pessoa, abre a vitrine nela. Quem nega escolhe na lista, que só traz
 * cidades com anúncio. A escolha fica guardada para as próximas visitas.
 *
 * Só a home redireciona sozinha: o header está em toda página, e abrir um evento não pode
 * virar um desvio para a vitrine.
 */
export function useCityPickerHook() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const naHome = pathname === ROUTES.home;
  const cidadeNaUrl = naHome ? (searchParams.get(SEARCH_PARAMS.city) ?? '') : '';
  const query = naHome ? (searchParams.get(SEARCH_PARAMS.query) ?? '') : '';
  const categoria = naHome ? (searchParams.get(SEARCH_PARAMS.categoria) ?? '') : '';

  // Fora da home a URL não diz a cidade: o botão mostra a escolha guardada. Lida no efeito
  // porque o servidor não tem `localStorage` e o primeiro render precisa bater com o dele.
  const [preferencia, setPreferencia] = useState('');
  useEffect(() => setPreferencia(storage.get(STORAGE_KEYS.cidadePreferida) ?? ''), [pathname]);
  const selectedCity = naHome ? cidadeNaUrl : preferencia;

  const [filter, setFilter] = useState('');
  const [localizando, setLocalizando] = useState(false);
  const [avisoDaLocalizacao, setAvisoDaLocalizacao] = useState<string | null>(null);

  const fetchCities = useCallback(() => listingService.cities(), []);
  const { data, loading, error, reload } = useAsync(fetchCities, {
    immediate: false,
    initialData: undefined,
  });

  const handleOpen = useCallback(() => {
    setFilter('');
    if (data === undefined || error) void reload();
  }, [data, error, reload]);

  const cities = useMemo(() => filterCities(data ?? [], filter), [data, filter]);

  const irPara = useCallback(
    (city: string, substituir: boolean) => {
      const destino = ROUTES.search({ query, city, categoria });
      if (substituir) router.replace(destino, { scroll: false });
      else router.push(destino, { scroll: false });
    },
    [router, query, categoria],
  );

  const selectCity = useCallback(
    (city: string) => {
      storage.set(STORAGE_KEYS.cidadePreferida, city);
      setPreferencia(city);
      setAvisoDaLocalizacao(null);
      irPara(city, false);
    },
    [irPara],
  );

  const detectarCidade = useCallback(
    async (origem: Origem): Promise<boolean> => {
      if (!('geolocation' in navigator)) {
        if (origem === 'pedido') setAvisoDaLocalizacao('Seu navegador não informa a localização.');
        return false;
      }
      storage.set(STORAGE_KEYS.localizacaoPedida, '1');
      setLocalizando(true);
      setAvisoDaLocalizacao(null);
      try {
        const { coords } = await posicaoAtual();
        const [detectada, comAnuncio] = await Promise.all([
          localidadeService.cidadeMaisProxima({ latitude: coords.latitude, longitude: coords.longitude }),
          data ?? listingService.cities(),
        ]);
        const cidade = cidadeComIngressos(comAnuncio, detectada.nome);
        if (!cidade) {
          if (origem === 'pedido') setAvisoDaLocalizacao(`Ainda não há ingressos à venda em ${detectada.nome}.`);
          return false;
        }
        storage.set(STORAGE_KEYS.cidadePreferida, cidade);
        setPreferencia(cidade);
        irPara(cidade, origem === 'automatica');
        return true;
      } catch (err) {
        if (origem === 'pedido') {
          const negou = foiNegada(err);
          setAvisoDaLocalizacao(
            negou
              ? 'A localização está bloqueada no navegador. Escolha a cidade na lista.'
              : 'Não foi possível descobrir sua cidade. Escolha na lista.',
          );
        }
        return false;
      } finally {
        setLocalizando(false);
      }
    },
    [data, irPara],
  );

  const usarMinhaLocalizacao = useCallback(
    async (close: () => void) => {
      if (await detectarCidade('pedido')) close();
    },
    [detectarCidade],
  );

  useEffect(() => {
    if (!naHome || decisaoTomada) return;
    decisaoTomada = true;
    void (async () => {
      const acao = acaoAoAbrir({
        cidadeNaUrl: cidadeNaUrl !== '',
        preferencia: storage.get(STORAGE_KEYS.cidadePreferida),
        localizacaoJaPedida: storage.get(STORAGE_KEYS.localizacaoPedida) !== null,
        permissao: 'geolocation' in navigator ? await estadoDaPermissao() : 'denied',
      });
      if (acao.tipo === 'aplicar-preferencia') irPara(acao.cidade, true);
      if (acao.tipo === 'detectar') void detectarCidade('automatica');
    })();
  }, [naHome, cidadeNaUrl, irPara, detectarCidade]);

  return {
    selectedCity,
    filter,
    setFilter,
    cities,
    loading,
    error,
    handleOpen,
    selectCity,
    localizando,
    avisoDaLocalizacao,
    usarMinhaLocalizacao,
  };
}
