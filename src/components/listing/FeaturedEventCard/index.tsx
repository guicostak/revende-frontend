import Link from 'next/link';
import { ROUTES } from '@/common/constants';
import { eventProximityLabel, formatDateTime } from '@/common/utils';
import { Badge, Heading, Icon, Price } from '@/components/ui';
import type { ListingDto } from '@/types';
import { EventPoster } from '../EventPoster';
import { SellerLine } from '../SellerLine';

interface FeaturedEventCardProps {
  /** A oferta mais barata do evento, com `eventOfferCount` (vitrine com `onePerEvent`). */
  listing: ListingDto;
}

/**
 * Slide do carrossel de destaques da home: o evento grande, com o menor preço entre
 * as ofertas dele.
 *
 * O preço é de um anúncio real — o mais barato —, então quem vende aparece junto,
 * como em todo lugar onde um anúncio aparece (`docs/negocio/confianca-do-vendedor.md`).
 */
export function FeaturedEventCard({ listing }: FeaturedEventCardProps) {
  const { event } = listing;
  const proximity = eventProximityLabel(event.date);
  const offers = listing.eventOfferCount ?? 1;

  return (
    <Link
      href={ROUTES.event(event.id)}
      className="group grid h-full overflow-hidden rounded-brand border border-line bg-surface transition-shadow duration-base hover:shadow-card md:grid-cols-2"
    >
      <EventPoster
        event={event}
        sizes="(max-width: 768px) 92vw, 40vw"
        className="aspect-video md:aspect-auto md:min-h-full"
      >
        {proximity && (
          <Badge overlay tone="warning" className="absolute left-4 top-4">
            {proximity}
          </Badge>
        )}
      </EventPoster>

      <div className="flex flex-col p-4 md:p-6">
        <p className="text-eyebrow uppercase text-muted">
          {formatDateTime(event.date)} · {event.city}
        </p>
        <Heading as="h3" size="section" className="mt-1 line-clamp-2">
          {event.name}
        </Heading>
        <p className="mt-1 line-clamp-1 text-sm text-muted">
          {event.venue}
          {event.category && ` · ${event.category}`}
        </p>

        <div className="mt-auto pt-4">
          <p className="text-sm text-muted">A partir de</p>
          <Price price={listing.price} originalPrice={listing.originalPrice} size="lg" className="mt-1" />
          <SellerLine name={listing.sellerName} className="mt-2" />
        </div>

        <p className="mt-4 flex items-center gap-1 border-t border-line pt-3 text-sm font-semibold text-brand-700">
          {offers === 1 ? 'Ver a oferta' : `Ver as ${offers} ofertas`}
          <Icon name="arrow-right" size="sm" className="transition-transform duration-base motion-safe:group-hover:translate-x-1" />
        </p>
      </div>
    </Link>
  );
}
