/** Minúsculas e sem acento: "São Paulo" e "sao paulo" são a mesma busca. */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

/** Filtra a lista pelo que foi digitado, em qualquer parte do nome. */
export function filterCities(cities: string[], term: string): string[] {
  const wanted = normalize(term);
  if (!wanted) return cities;
  return cities.filter((city) => normalize(city).includes(wanted));
}
