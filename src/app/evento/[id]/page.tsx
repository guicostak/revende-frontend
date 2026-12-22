import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ROUTES } from '@/common/constants';
import {
  breadcrumbJsonLd,
  eventJsonLd,
  jsonLdGraph,
  seoDescription,
  seoTitle,
} from '@/common/utils';
import { BuyButton, EventPoster, ListingRow, LocalEData } from '@/components/listing';
import { JsonLd } from '@/components/seo';
import { PaymentProtection } from '@/components/trust';
import { Breadcrumb, EmptyState, Heading, Section } from '@/components/ui';
import { loadEventPage } from './loaders/eventLoader';

interface EventoPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: EventoPageProps): Promise<Metadata> {
  const { id } = await params;
  const data = await loadEventPage(Number(id));

  if (!data) {
    return { title: 'Evento não encontrado', robots: { index: false, follow: false } };
  }

  const { event, listings } = data;
  const canonical = ROUTES.event(event.id);
  const active = listings.filter((listing) => listing.status === 'ATIVO');
  const cheapest = active.length > 0 ? Math.min(...active.map((l) => l.price)) : null;

  const description = event.description
    ? seoDescription(event.description)
    : seoDescription(
        `Ingressos de revenda para ${event.name}, em ${event.venue}, ${event.city}. ` +
          (cheapest !== null
            ? `${active.length} anúncio(s) a partir de R$ ${cheapest.toFixed(2)}.`
            : 'Acompanhe novos anúncios na Revende.'),
      );

  return {
    title: seoTitle(
      `Ingressos para ${event.name} em ${event.city}`,
      `Ingressos para ${event.name}`,
      event.name,
    ),
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      title: `Ingressos para ${event.name} em ${event.city}`,
      description,
      url: canonical,
      ...(event.imageUrl ? { images: [{ url: event.imageUrl, alt: event.name }] } : {}),
    },
  };
}

export default async function EventoPage({ params }: EventoPageProps) {
  const { id } = await params;
  const data = await loadEventPage(Number(id));

  if (!data) notFound();

  const { event, listings } = data;
  const activeListings = listings.filter((listing) => listing.status === 'ATIVO');

  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          eventJsonLd(event, listings),
          breadcrumbJsonLd([
            { name: 'Início', path: ROUTES.home },
            { name: event.name, path: ROUTES.event(event.id) },
          ]),
        )}
      />

      <Section spacing="sm" as="div">
        <Breadcrumb items={[{ name: 'Início', path: ROUTES.home }, { name: event.name }]} />
      </Section>

      {/* Faixa escura do evento: a gramática da página de evento da Sympla, que o
          comprador já conhece. Sem imagem, a faixa já é o pôster — um pôster
          tipográfico ao lado repetiria o título dentro de uma caixa da mesma cor. */}
      <Section
        tone="inverse"
        className={event.imageUrl ? 'grid items-center gap-6 md:grid-cols-2 md:gap-8' : undefined}
      >
        {event.imageUrl && (
          <EventPoster
            event={event}
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
            className="aspect-2/1 rounded-brand md:aspect-4/3"
          />
        )}
        <div className={event.imageUrl ? undefined : 'border-l-4 border-brand-500 pl-4 md:pl-6'}>
          {event.category && (
            <p className="text-eyebrow uppercase text-on-brand/80">{event.category}</p>
          )}
          <Heading as="h1" size="display" tone="onBrand" className="mt-1">
            {event.name}
          </Heading>
          <LocalEData date={event.date} city={event.city} venue={event.venue} tone="inverse" className="mt-3" />
          {event.description && (
            <p className="mt-4 line-clamp-3 max-w-prose leading-relaxed text-on-brand/80 md:line-clamp-none">
              {event.description}
            </p>
          )}
        </div>
      </Section>

      <Section labelledBy="anuncios-titulo" className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Heading as="h2" id="anuncios-titulo" className="mb-4">
            Ingressos disponíveis ({activeListings.length})
          </Heading>

          {activeListings.length === 0 ? (
            <EmptyState
              title="Nenhum ingresso à venda para este evento no momento."
              description="Volte mais tarde — anúncios novos aparecem aqui assim que são publicados."
            />
          ) : (
            <div className="space-y-4">
              {activeListings.map((listing) => (
                <ListingRow
                  key={listing.id}
                  listing={listing}
                  actions={<BuyButton listing={listing} />}
                />
              ))}
            </div>
          )}
        </div>

        {/* Ao lado da decisão de compra, e acompanhando a rolagem no desktop. */}
        <aside className="h-fit rounded-brand bg-surface-muted p-6 lg:sticky lg:top-24">
          <PaymentProtection />
        </aside>
      </Section>
    </>
  );
}
