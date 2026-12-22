import { ROUTES } from '@/common/constants';
import { eventProximityLabel } from '@/common/utils';
import { Badge, ButtonLink, Heading, Price } from '@/components/ui';
import type { ListingDto } from '@/types';
import { EventPoster } from '../EventPoster';
import { LocalEData } from '../LocalEData';
import { SellerLine } from '../SellerLine';

interface FeaturedEventCardProps {
  /** O anúncio mais barato do evento, com `eventOfferCount` (vitrine com `onePerEvent`). */
  listing: ListingDto;
}

/**
 * Banner do carrossel de destaques da home: a foto (ou o cartaz) ocupa o slide inteiro e
 * o texto fica na base, sobre um degradê escuro.
 *
 * O preço é de um anúncio real — o mais barato —, então quem vende aparece junto, como em
 * todo lugar onde um anúncio aparece (`docs/negocio/confianca-do-vendedor.md`).
 *
 * O botão é o único link: o `::after` dele estica a área de clique sobre o banner todo,
 * sem aninhar um link dentro de outro.
 */
export function FeaturedEventCard({ listing }: FeaturedEventCardProps) {
  const { event } = listing;
  const proximity = eventProximityLabel(event.date);
  const offers = listing.eventOfferCount ?? 1;
  const action = offers === 1 ? 'Ver o anúncio' : `Ver os ${offers} anúncios`;
  // "Último ingresso" só quando é verdade para o evento: um anúncio só, com um ingresso.
  const lastTicket = offers === 1 && listing.quantity === 1;

  return (
    <article className="group relative h-full overflow-hidden rounded-brand bg-ink text-on-brand">
      <EventPoster event={event} variant="backdrop" sizes="(max-width: 1024px) 92vw, 66rem" />
      {/* Película só sobre foto: é ela que garante 4.5:1 para o texto branco em qualquer imagem. */}
      {event.imageUrl && (
        <>
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-ink/30 via-ink/60 to-ink/90" />
          {/* No desktop o texto fica à esquerda: escurecer esse lado tira a foto da disputa com o preço. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-linear-to-r from-ink/70 via-ink/20 to-transparent md:block"
          />
        </>
      )}

      <div className="relative flex h-full min-h-104 flex-col justify-between gap-8 p-6 md:min-h-96 md:p-8 lg:min-h-104">
        <div className="flex flex-wrap items-center gap-2">
          {proximity && (
            <Badge overlay tone="brand">
              {proximity}
            </Badge>
          )}
          {lastTicket && (
            <Badge overlay tone="brand">
              Último ingresso
            </Badge>
          )}
          {event.category && <Badge tone="inverse">{event.category}</Badge>}
        </div>

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <Heading as="h3" size="banner" tone="onBrand" className="line-clamp-2">
              {event.name}
            </Heading>
            <LocalEData date={event.date} city={event.city} venue={event.venue} tone="inverse" className="mt-2" />
            <SellerLine name={listing.sellerName} pictureUrl={listing.sellerPictureUrl} tone="inverse" className="mt-2" />

            <p className="mt-4 text-xs text-on-brand/80">A partir de</p>
            <Price
              price={listing.price}
              originalPrice={listing.originalPrice}
              size="lg"
              tone="inverse"
              className="mt-1"
            />
          </div>

          <ButtonLink
            href={ROUTES.event(event.id)}
            aria-label={`${action} de ${event.name}`}
            className="w-full shrink-0 after:absolute after:inset-0 after:content-[''] md:w-auto"
          >
            {action}
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
