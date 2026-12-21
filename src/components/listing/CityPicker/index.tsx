'use client';

import { Icon, Popover, PopoverItem, Spinner } from '@/components/ui';
import { useCityPickerHook } from './hooks/useCityPickerHook';

const ALL_CITIES = 'Todas as cidades';

/** Filtro de cidade do header: mostra a cidade atual e troca por outra. */
export function CityPicker() {
  const { selectedCity, filter, setFilter, cities, loading, error, handleOpen, selectCity } =
    useCityPickerHook();

  return (
    <Popover
      align="end"
      onOpen={handleOpen}
      triggerLabel={`Cidade: ${selectedCity || ALL_CITIES}`}
      trigger={
        <>
          <Icon name="map-pin" size="md" className="text-brand-500" />
          <span className="hidden max-w-40 truncate md:inline">{selectedCity || ALL_CITIES}</span>
          <Icon name="chevron-down" size="sm" className="text-muted" />
        </>
      }
    >
      {(close) => {
        const choose = (city: string) => {
          selectCity(city);
          close();
        };

        return (
          <div className="space-y-2">
            <input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Buscar cidade"
              aria-label="Buscar cidade"
              autoFocus
              className="min-h-11 w-full rounded-brand border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors duration-fast placeholder:text-muted focus:border-brand-500"
            />

            <ul className="max-h-64 overflow-y-auto" aria-label="Cidades com ingressos à venda">
              <li>
                <PopoverItem selected={!selectedCity} onSelect={() => choose('')}>
                  {ALL_CITIES}
                </PopoverItem>
              </li>
              {cities.map((city) => (
                <li key={city}>
                  <PopoverItem selected={city === selectedCity} onSelect={() => choose(city)}>
                    {city}
                  </PopoverItem>
                </li>
              ))}
            </ul>

            {loading && (
              <div className="px-3 py-2">
                <Spinner label="Carregando cidades..." />
              </div>
            )}
            {error && (
              <p role="alert" className="px-3 py-2 text-sm text-danger">
                Não foi possível carregar as cidades.
              </p>
            )}
            {!loading && !error && filter && cities.length === 0 && (
              <p className="px-3 py-2 text-sm text-muted">Nenhuma cidade com ingresso à venda.</p>
            )}
          </div>
        );
      }}
    </Popover>
  );
}
