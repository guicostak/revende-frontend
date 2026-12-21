'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ROUTES, SEARCH_PARAMS } from '@/common/constants';

/**
 * A busca vive na URL (`?q=`), não em estado local: o resultado fica
 * compartilhável, o botão voltar funciona e o servidor consegue renderizar a
 * lista já filtrada. Buscar não apaga a cidade escolhida no seletor.
 */
export function useListingSearchFieldHook() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryFromUrl = searchParams.get(SEARCH_PARAMS.query) ?? '';
  const city = searchParams.get(SEARCH_PARAMS.city) ?? '';

  const [value, setValue] = useState(queryFromUrl);

  // Mantém o campo em sincronia quando a navegação vem de fora (voltar, link).
  useEffect(() => {
    setValue(queryFromUrl);
  }, [queryFromUrl]);

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      router.push(ROUTES.search({ query: value, city }));
    },
    [value, city, router],
  );

  return { value, setValue, handleSubmit };
}
