import type { Metadata } from 'next';
import { seoDescription, seoTitle } from '@/common/utils';
import { SITE } from '@/config';
import { CategoriaCard, FeaturedEventCard, ListingCard } from '@/components/listing';
import { PaymentProtection } from '@/components/trust';
import { ROUTES } from '@/common/constants';
import { Alert, ButtonLink, Carousel, EmptyState, Heading, ScrollRow, Section, TextLink } from '@/components/ui';
import { tituloDaVitrine } from './helpers/tituloDaVitrine';
import { loadHomePage } from './loaders/homeLoader';

export const metadata: Metadata = {
  // `title.template` do layout raiz não se aplica ao próprio segmento raiz —
  // a home precisa carregar a marca no título.
  title: { absolute: `${seoTitle('Ingressos de revenda para shows e eventos')} · ${SITE.name}` },
  description: seoDescription(
    'Compre ingresso de quem não vai mais ao show, com o valor retido até a entrega. Ou revenda o seu ingresso de festival, teatro ou show que você não vai usar.',
  ),
  alternates: { canonical: '/' },
};

interface HomePageProps {
  searchParams: Promise<{ q?: string; cidade?: string; categoria?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { q = '', cidade = '', categoria = '' } = await searchParams;
  const {
    listings: results,
    featured,
    categorias,
    categoriaAtual,
    total,
    error,
  } = await loadHomePage(q, cidade, categoria);
  const filtered = Boolean(q || cidade || categoria);

  return (
    <>
      <Section as="div">
        {/* Home enxuta: título, uma linha de proteção e os ingressos. A explicação longa
            (como a proteção funciona) fica para a página "Sobre". */}
        <Heading as="h1" size="display" className="text-balance">
          Compre ingressos de <span className="text-brand-600">quem não vai mais</span>
        </Heading>
        <div className="mt-2">
          <PaymentProtection variant="notice" />
        </div>

        {featured.length > 0 && (
          <div className="mt-8">
            <Carousel
              labelledBy="destaques-titulo"
              heading={
                <Heading as="h2" id="destaques-titulo">
                  Ingressos à venda
                </Heading>
              }
            >
              {featured.map((listing) => (
                <FeaturedEventCard key={listing.event.id} listing={listing} />
              ))}
            </Carousel>
          </div>
        )}

        {/* Entrada por tipo de evento, como as coleções da Sympla. Mesmo bloco do carrossel,
            sem linha entre os dois: é a mesma descoberta. Some na busca e com uma categoria
            escolhida — ali a pessoa já disse o que quer. */}
        {categorias.length > 0 && !q && !categoriaAtual && (
          <section aria-labelledby="categorias-titulo" className="mt-8 md:mt-12">
            <ScrollRow
              labelledBy="categorias-titulo"
              heading={
                <Heading as="h2" id="categorias-titulo">
                  Explore por categoria
                </Heading>
              }
            >
              {categorias.map((item) => (
                <CategoriaCard
                  key={item.slug}
                  categoria={item}
                  href={ROUTES.search({ categoria: item.slug, city: cidade })}
                />
              ))}
            </ScrollRow>
          </section>
        )}
      </Section>


      <Section labelledBy="vitrine-titulo" divided>
        {/* A cidade se escolhe no header; o título diz qual está valendo. */}
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <Heading as="h2" id="vitrine-titulo">
              {tituloDaVitrine({ query: q, city: cidade, categoria: categoriaAtual?.nome })}
            </Heading>
            {/* Sem resultado, o estado vazio já oferece "Ver todos os eventos". */}
            {categoriaAtual && results.length > 0 && (
              <TextLink href={ROUTES.search({ city: cidade })} className="mt-1 inline-block text-sm">
                Ver todas as categorias
              </TextLink>
            )}
          </div>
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
            title={filtered ? 'Ninguém está revendendo isso agora' : 'Ainda não tem ingresso à venda'}
            action={
              filtered ? (
                <ButtonLink href={ROUTES.home} variant="secondary">
                  Ver todos os eventos
                </ButtonLink>
              ) : (
                <ButtonLink href={ROUTES.createListing}>Anunciar meu ingresso</ButtonLink>
              )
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
    </>
  );
}
