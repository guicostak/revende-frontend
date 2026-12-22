'use client';

import { useCallback, useMemo, useState } from 'react';
import { buscarCidades, nomeOficialDaCidade } from '@/common/utils';
import type { AutocompleteOption } from '@/components/ui';
import { useAsync } from '@/hooks';
import { localidadeService } from '@/services';
import type { Cidade } from '@/types';

/** Mesma frase no campo e no envio do formulário. */
export const CIDADE_FORA_DA_LISTA = 'Escolha uma cidade da lista.';

interface OpcaoDeCidade extends AutocompleteOption {
  cidade: Cidade;
}

/**
 * Cidade com sugestões do IBGE. A lista (~55 KB com gzip) só é pedida quando alguém entra
 * no campo, e de novo só se a primeira tentativa falhou.
 */
export function useCidadeFieldHook(valor: string, onChange: (cidade: string) => void) {
  const buscarLista = useCallback(() => localidadeService.cidades(), []);
  const { data, loading, error, reload } = useAsync(buscarLista, { immediate: false, initialData: undefined });

  const handleFocus = useCallback(() => {
    if ((data === undefined && !loading) || error) void reload();
  }, [data, loading, error, reload]);

  const opcoes = useMemo<OpcaoDeCidade[]>(
    () =>
      buscarCidades(data ?? [], valor).map((cidade) => ({
        key: String(cidade.id),
        label: cidade.nome,
        detail: cidade.uf,
        cidade,
      })),
    [data, valor],
  );

  // O aviso de "fora da lista" só aparece depois que a pessoa sai do campo: no meio da
  // digitação, "São Pa" ainda não é cidade nenhuma e não é erro.
  const [saiuDoCampo, setSaiuDoCampo] = useState(false);

  const handleSelect = useCallback((opcao: OpcaoDeCidade) => onChange(opcao.cidade.nome), [onChange]);

  /** Quem digitou "sao paulo" e saiu do campo fica com "São Paulo". */
  const handleBlur = useCallback(() => {
    setSaiuDoCampo(true);
    const oficial = data ? nomeOficialDaCidade(data, valor) : null;
    if (oficial && oficial !== valor) onChange(oficial);
  }, [data, valor, onChange]);

  const foraDaLista = saiuDoCampo && data !== undefined && valor.trim() !== '' && !nomeOficialDaCidade(data, valor);

  let hint: string | undefined;
  if (loading) hint = 'Carregando cidades...';
  else if (error) hint = 'Não foi possível carregar a lista de cidades. Digite o nome.';

  return {
    opcoes,
    hint,
    erroDaLista: foraDaLista ? CIDADE_FORA_DA_LISTA : undefined,
    handleFocus,
    handleBlur,
    handleSelect,
  };
}
