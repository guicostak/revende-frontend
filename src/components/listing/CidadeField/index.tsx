'use client';

import { Autocompletefield } from '@/components/ui';
import { useCidadeFieldHook } from './hooks/useCidadeFieldHook';

export { CIDADE_FORA_DA_LISTA } from './hooks/useCidadeFieldHook';

interface CidadeFieldProps {
  value: string;
  onChange: (cidade: string) => void;
  name?: string;
  required?: boolean;
  error?: string;
}

/**
 * Campo de cidade com os municípios do IBGE. Escolher da lista grava a grafia oficial
 * ("São Paulo", não "Sao paulo"), que é o que a busca da vitrine compara. O backend guarda
 * a cidade como texto: a padronização é feita aqui, e conferida de novo no envio.
 */
export function CidadeField({ value, onChange, name = 'city', required, error }: CidadeFieldProps) {
  const { opcoes, hint, erroDaLista, handleFocus, handleBlur, handleSelect } = useCidadeFieldHook(value, onChange);

  return (
    <Autocompletefield
      label="Cidade"
      name={name}
      placeholder="Comece a digitar"
      required={required}
      error={error ?? erroDaLista}
      hint={hint}
      value={value}
      onValueChange={onChange}
      options={opcoes}
      onOptionSelect={handleSelect}
      onFocus={handleFocus}
      onBlur={handleBlur}
    />
  );
}
