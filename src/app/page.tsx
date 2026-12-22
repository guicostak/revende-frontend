import type { Metadata } from 'next';
import { seoDescription, seoTitle } from '@/common/utils';
import { SITE } from '@/config';
import { FeaturedEventCard, ListingCard } from '@/components/listing';
import { PaymentProtection } from '@/components/trust';
import { Alert, Carousel, EmptyState, Eyebrow, Heading, Section } from '@/components/ui';
import { loadHomePage } from './loaders/homeLoader';

export const metadata: Metadata = {
  // `title.template` do layout raiz não se aplica ao próprio segmento raiz —
  // a home precisa carregar a marca no título.
  title: { absolute: `${seoTitle('Ingressos de revenda para shows e eventos')} · ${SITE.name}` },
  description: seoDescription(
    'Compre e revenda ingressos de shows, festivais e eventos com segurança. Encontre ingresso para evento esgotado ou repasse o que você não vai usar.',
  ),
  alternates: { canonical: '/' },
};

/** Título da vitrine: diz o que está sendo mostrado, com busca e cidade. */
function resultsTitle(query: string, city: string): string {
  if (query && city) return `Resultados para "${query}" em ${city}`;
  if (query) return `Resultados para "${query}"`;
  if (city) return `Ingressos à venda em ${city}`;
  return 'Ingressos à venda';
}

interface HomePageProps {
  searchParams: Promise<{ q?: string; cidade?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { q = '', cidade = '' } = await searchParams;
  const { listings: results, featured, total, error } = await loadHomePage(q, cidade);
  const filtered = Boolean(q || cidade);

  return (
    <>
      <Section tone="tint" spacing="lg" as="div">
        <Eyebrow>Revenda de ingressos entre pessoas</Eyebrow>
        <Heading as="h1" size="display" className="mt-2 max-w-2xl">
          Ingressos de quem não vai mais, com pagamento protegido
        </Heading>
        <p className="mt-4 max-w-2xl text-pretty text-muted md:text-lg">
          Ache ingresso para o evento esgotado ou repasse o que você não vai usar.
        </p>

        {featured.length > 0 && (
          <div className="mt-8 md:mt-12">
            <Carousel
              labelledBy="destaques-titulo"
              heading={
                <Heading as="h2" id="destaques-titulo">
                  Eventos com mais ofertas
                </Heading>
              }
            >
              {featured.map((listing) => (
                <FeaturedEventCard key={listing.event.id} listing={listing} />
              ))}
            </Carousel>
          </div>
        )}
      </Section>

      <Section labelledBy="vitrine-titulo">
        <div className="mb-6 flex items-end justify-between gap-4">
          <Heading as="h2" id="vitrine-titulo">
            {resultsTitle(q, cidade)}
          </Heading>
          <span className="shrink-0 text-sm text-muted">
            {total === 1 ? '1 evento' : `${total} eventos`}
          </span>
        </div>

        {error && (
          <Alert>
            Não foi possível carregar os anúncios: {error}
            <p className="mt-1 text-xs opacity-80">
              Verifique se a API está rodando e se NEXT_PUBLIC_API_URL aponta para ela.
            </p>
          </Alert>
        )}

        {!error && results.length === 0 && (
          <EmptyState
            title={filtered ? 'Nenhum ingresso encontrado' : 'Nenhum ingresso à venda no momento'}
            description={
              filtered
                ? 'Tente outro evento, outra cidade ou "Todas as cidades" no topo da página.'
                : 'Assim que alguém anunciar um ingresso, ele aparece aqui.'
            }
          />
        )}

        {results.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {results.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </Section>

      <Section tone="tint" as="div">
        <PaymentProtection variant="band" />
      </Section>
    </>
  );
}
