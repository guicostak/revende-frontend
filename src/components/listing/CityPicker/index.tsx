'use client';

import { Icon, Popover, PopoverItem, Spinner } from '@/components/ui';
import { useCityPickerHook } from './hooks/useCityPickerHook';

const ALL_CITIES = 'Todas as cidades';

/**
 * Cidade da vitrine, no header (como a Sympla): mostra a cidade atual e troca por outra.
 * Na primeira visita à home tenta a localização do navegador sozinho — ver
 * `useCityPickerHook`. Escolher em qualquer página leva à vitrine daquela cidade.
 */
export function CityPicker() {
  const {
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
  } = useCityPickerHook();

  return (
    <Popover
      align="end"
      tone="brand"
      onOpen={handleOpen}
      triggerLabel={`Cidade: ${selectedCity || ALL_CITIES}`}
      trigger={
        <>
          <Icon name="map-pin" size="md" />
          {/*
            No celular o botão divide a linha com a busca: sem seta, nome cortado com
            reticências e "Cidade" no lugar de "Todas as cidades". O nome completo vai no
            aria-label do gatilho.
          */}
          <span className="max-w-20 truncate md:max-w-40">
            {localizando ? (
              'Localizando...'
            ) : selectedCity ? (
              selectedCity
            ) : (
              <>
                <span className="md:hidden">Cidade</span>
                <span className="hidden md:inline">{ALL_CITIES}</span>
              </>
            )}
          </span>
          <Icon name="chevron-down" size="sm" className="hidden md:block" />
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
            <button
              type="button"
              onClick={() => void usarMinhaLocalizacao(close)}
              disabled={localizando}
              className="flex min-h-11 w-full items-center gap-2 rounded-brand px-3 text-left text-sm font-semibold text-brand-600 transition-colors duration-fast hover:bg-surface-muted disabled:cursor-wait disabled:opacity-60"
            >
              <Icon name="locate" size="sm" />
              {localizando ? 'Procurando sua cidade...' : 'Usar minha localização'}
            </button>
            {avisoDaLocalizacao && (
              <p role="status" className="px-3 text-sm text-muted">
                {avisoDaLocalizacao}
              </p>
            )}

            <input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Buscar cidade"
              aria-label="Buscar cidade"
              autoFocus
              className="min-h-11 w-full rounded-brand border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors duration-fast placeholder:text-muted focus:border-ink"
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
