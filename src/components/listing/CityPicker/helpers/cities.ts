import { normalizeForSearch as normalize } from '@/common/utils';

/** Filtra a lista pelo que foi digitado, em qualquer parte do nome. */
export function filterCities(cities: string[], term: string): string[] {
  const wanted = normalize(term);
  if (!wanted) return cities;
  return cities.filter((city) => normalize(city).includes(wanted));
}
