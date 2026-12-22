'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/common/constants';
import { useAsync, useForm, useRequireAuth } from '@/hooks';
import { eventService, listingService, toErrorMessage } from '@/services';
import type { TicketType } from '@/types';
import { motivoParaNaoAnunciar, plataformaDoEvento } from '../helpers/plataformaDoEvento';

const INITIAL_LISTING = {
  eventId: '',
  originalPrice: '',
  price: '',
  quantity: '1',
  description: '',
};

/**
 * Fluxo de publicação de anúncio: escolhe um evento do catálogo e cria o anúncio.
 * Quem vende não cadastra evento — o catálogo é nosso (decisão de 2026-12-22).
 * Também garante que a página só é usada por quem está logado.
 */
export function useAnunciarHook() {
  const router = useRouter();
  const { checking } = useRequireAuth();

  // Os 60 eventos mais próximos: o teto de uma página da API. Busca por nome entra
  // quando o catálogo passar disso.
  const fetchEvents = useCallback(
    async () => (await eventService.list({ size: 60 })).content,
    [],
  );
  const { data: events } = useAsync(fetchEvents, { initialData: [] });

  const [ticketType, setTicketType] = useState<TicketType>('INTEIRA');
  const listingForm = useForm(INITIAL_LISTING);

  // Sem plataforma que permita a troca de titular, não há anúncio: dito ao escolher o
  // evento, e não só depois de preencher tudo.
  const eventoEscolhido = useMemo(
    () => (events ?? []).find((event) => String(event.id) === listingForm.values.eventId),
    [events, listingForm.values.eventId],
  );
  const bloqueioDoEvento = motivoParaNaoAnunciar(eventoEscolhido);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setError(null);
      setSubmitting(true);
      try {
        const { eventId, originalPrice, price, quantity, description } = listingForm.values;
        if (!Number(eventId)) throw new Error('Selecione um evento');
        if (bloqueioDoEvento) throw new Error(bloqueioDoEvento);

        await listingService.create({
          eventId: Number(eventId),
          ticketType,
          originalPrice: Number(originalPrice),
          price: Number(price),
          quantity: Number(quantity),
          description: description || undefined,
        });

        router.push(ROUTES.myListings);
      } catch (err) {
        setError(toErrorMessage(err, 'Não foi possível publicar o anúncio'));
      } finally {
        setSubmitting(false);
      }
    },
    [listingForm.values, bloqueioDoEvento, ticketType, router],
  );

  return {
    checking,
    events: events ?? [],
    plataformaDoEventoEscolhido: plataformaDoEvento(eventoEscolhido),
    bloqueioDoEvento,
    ticketType,
    setTicketType,
    listingForm,
    error,
    submitting,
    handleSubmit,
  };
}
