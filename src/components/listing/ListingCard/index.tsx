import Link from 'next/link';
import { ROUTES, TICKET_TYPE_LABELS } from '@/common/constants';
import { eventProximityLabel, formatDateTime } from '@/common/utils';
import { Badge, Heading, Icon, Price } from '@/components/ui';
import type { ListingDto } from '@/types';
import { EventPoster } from '../EventPoster';
import { QuantityHint } from '../QuantityHint';
import { SellerLine } from '../SellerLine';

interface ListingCardProps {
  listing: ListingDto;
}

/**
 * Card de anúncio das grades (home, busca). É o único elemento com borda na
 * vitrine — o que tem contorno é o que se clica.
 *
 * Anatomia fixa, nesta ordem: arte · quando e onde · o quê · preço · quem vende.
 * Na home é a oferta mais barata do evento; as outras viram uma linha no rodapé.
 */
export function ListingCard({ listing }: ListingCardProps) {
  const { event } = listing;
  const proximity = eventProximityLabel(event.date);
  const otherOffers = (listing.eventOfferCount ?? 1) - 1;

  return (
    <Link
      href={ROUTES.event(event.id)}
      className="group flex flex-col overflow-hidden rounded-brand border border-line bg-surface transition-shadow duration-base hover:shadow-card"
    >
      <EventPoster
        event={event}
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="aspect-video"
      >
        {/* Urgência a partir de fato real: docs/negocio/urgencia-honesta.md */}
        {proximity && (
          <Badge overlay tone="warning" className="absolute left-4 top-4">
            {proximity}
          </Badge>
        )}
      </EventPoster>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-eyebrow uppercase text-muted">
          {formatDateTime(event.date)} · {event.city}
        </p>
        <Heading as="h3" className="mt-1 line-clamp-2">
          {event.name}
        </Heading>
        <p className="mt-1 text-sm text-muted">
          {TICKET_TYPE_LABELS[listing.ticketType]}
          {event.category && ` · ${event.category}`}
        </p>

        <div className="mt-auto flex items-end justify-between gap-4 pt-4">
          <Price price={listing.price} originalPrice={listing.originalPrice} />
          <QuantityHint quantity={listing.quantity} className="shrink-0" />
        </div>

        <SellerLine name={listing.sellerName} className="mt-4 border-t border-line pt-3" />

        {/* O card leva à página do evento, onde estão todas: aqui é só o aviso. */}
        {otherOffers > 0 && (
          <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-brand-700">
            {otherOffers === 1 ? 'Mais 1 oferta deste evento' : `Mais ${otherOffers} ofertas deste evento`}
            <Icon name="arrow-right" size="sm" />
          </p>
        )}
      </div>
    </Link>
  );
}
