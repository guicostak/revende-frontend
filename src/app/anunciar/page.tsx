'use client';

import { TICKET_TYPE_LABELS } from '@/common/constants';
import {
  Alert,
  Button,
  Card,
  Heading,
  PageHeader,
  PageLoader,
  Selectfield,
  Textareafield,
  Textfield,
  Container,
} from '@/components/ui';
import { TICKET_TYPES } from '@/types';
import { useAnunciarHook } from './hooks/useAnunciarHook';

export default function AnunciarPage() {
  const {
    checking,
    events,
    plataformaDoEventoEscolhido,
    bloqueioDoEvento,
    ticketType,
    setTicketType,
    listingForm,
    error,
    submitting,
    handleSubmit,
  } = useAnunciarHook();

  if (checking) return <PageLoader />;

  return (
    <Container className="max-w-2xl py-8">
      <PageHeader
        title="Anunciar ingresso"
        description="Publique seu ingresso para revenda. Defina o preço e os detalhes."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <Heading as="h2" size="card">
            Evento
          </Heading>

          <Selectfield
            label="Selecione o evento"
            name="eventId"
            wrapperClassName="mt-4"
            value={listingForm.values.eventId}
            onChange={listingForm.handleChange}
            hint={plataformaDoEventoEscolhido ?? 'Por enquanto, só dá para anunciar nos eventos desta lista.'}
            error={bloqueioDoEvento ?? undefined}
            required
          >
            <option value="">— escolha —</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} · {event.city}
              </option>
            ))}
          </Selectfield>
        </Card>

        <Card>
          <Heading as="h2" size="card">
            Detalhes do ingresso
          </Heading>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Selectfield
              label="Tipo"
              value={ticketType}
              onChange={(event) => setTicketType(event.target.value as typeof ticketType)}
            >
              {TICKET_TYPES.map((type) => (
                <option key={type} value={type}>
                  {TICKET_TYPE_LABELS[type]}
                </option>
              ))}
            </Selectfield>
            <Textfield
              label="Quantidade"
              name="quantity"
              type="number"
              min={1}
              value={listingForm.values.quantity}
              onChange={listingForm.handleChange}
              required
            />
            <Textfield
              label="Preço original (R$)"
              name="originalPrice"
              type="number"
              min={0}
              step="0.01"
              value={listingForm.values.originalPrice}
              onChange={listingForm.handleChange}
              required
            />
            <Textfield
              label="Preço de revenda (R$)"
              name="price"
              type="number"
              min={0}
              step="0.01"
              value={listingForm.values.price}
              onChange={listingForm.handleChange}
              required
            />
          </div>

          <Textareafield
            label="Descrição (opcional)"
            name="description"
            wrapperClassName="mt-4"
            placeholder="Ex: setor, fileira, motivo da revenda..."
            value={listingForm.values.description}
            onChange={listingForm.handleChange}
          />
        </Card>

        {error && <Alert>{error}</Alert>}

        <Button type="submit" fullWidth size="lg" disabled={submitting || bloqueioDoEvento !== null}>
          {submitting ? 'Publicando...' : 'Publicar anúncio'}
        </Button>
      </form>
    </Container>
  );
}
