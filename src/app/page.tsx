import type { Metadata } from 'next';
import { seoDescription, seoTitle } from '@/common/utils';
import { SITE } from '@/config';
import { ListingCard } from '@/components/listing';
import { Alert, EmptyState, Heading } from '@/components/ui';
import { filterListings, loadHomePage } from './loaders/homeLoader';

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
  const { listings, error } = await loadHomePage();
  const results = filterListings(listings, { query: q, city: cidade });
  const filtered = Boolean(q || cidade);

  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-brand bg-gradient-to-br from-brand-500 to-brand-700 px-6 py-12 md:px-12">
        <Heading as="h1" size="display" tone="onBrand" className="max-w-2xl">
          Revenda e compre ingressos com segurança
        </Heading>
        <p className="mt-4 max-w-xl text-brand-100">
          O jeito simples de repassar aquele ingresso que você não vai usar — ou achar aquele
          evento esgotado.
        </p>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <Heading as="h2">
            {resultsTitle(q, cidade)}
          </Heading>
          <span className="shrink-0 text-sm text-muted">{results.length} resultado(s)</span>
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {results.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
