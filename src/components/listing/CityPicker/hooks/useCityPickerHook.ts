'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ROUTES, SEARCH_PARAMS } from '@/common/constants';
import { useAsync } from '@/hooks';
import { listingService } from '@/services';
import { citiesWithListings, filterCities } from '../helpers/cities';

/**
 * Seletor de cidade do header.
 *
 * A lista só é buscada quando alguém abre o seletor — e de novo só se a
 * primeira tentativa falhou. A cidade escolhida vai para a URL (`?cidade=`),
 * junto com a busca que já estava lá.
 */
export function useCityPickerHook() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCity = searchParams.get(SEARCH_PARAMS.city) ?? '';
  const query = searchParams.get(SEARCH_PARAMS.query) ?? '';

  const [filter, setFilter] = useState('');

  const fetchCities = useCallback(
    async () => citiesWithListings(await listingService.list()),
    [],
  );
  const { data, loading, error, reload } = useAsync(fetchCities, {
    immediate: false,
    initialData: undefined,
  });

  const handleOpen = useCallback(() => {
    setFilter('');
    if (data === undefined || error) void reload();
  }, [data, error, reload]);

  const cities = useMemo(() => filterCities(data ?? [], filter), [data, filter]);

  const selectCity = useCallback(
    (city: string) => router.push(ROUTES.search({ query, city })),
    [router, query],
  );

  return {
    selectedCity,
    filter,
    setFilter,
    cities,
    loading,
    error,
    handleOpen,
    selectCity,
  };
}
