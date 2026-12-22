import { ROUTES } from '@/common/constants';
import { Container, Icon, Logo, TextLink } from '@/components/ui';
import { DADOS_INSTITUCIONAIS_SAO_EXEMPLO, EMPRESA, REDES_SOCIAIS } from '@/config';
import { mostrarDadosInstitucionais } from './helpers/dadosInstitucionais';

const GRUPOS = [
  {
    titulo: 'Acesso rápido',
    links: [
      { rotulo: 'Todos os eventos', href: ROUTES.home },
      { rotulo: 'Anunciar ingresso', href: ROUTES.createListing },
      { rotulo: 'Meus anúncios', href: ROUTES.myListings },
      { rotulo: 'Central de ajuda', href: ROUTES.ajuda },
    ],
  },
  {
    titulo: 'Termos e políticas',
    links: [
      { rotulo: 'Termos de uso', href: ROUTES.termosDeUso },
      { rotulo: 'Política de compra e revenda', href: ROUTES.politicaDeCompra },
      { rotulo: 'Política de cookies', href: ROUTES.politicaDeCookies },
      { rotulo: 'Política de privacidade', href: ROUTES.politicaDePrivacidade },
    ],
  },
  {
    titulo: 'Sobre a Revende',
    links: [
      { rotulo: 'Como funciona', href: ROUTES.comoFunciona },
      { rotulo: 'Quem somos', href: ROUTES.sobre },
      { rotulo: 'Trabalhe com a gente', href: ROUTES.trabalheConosco },
    ],
  },
] as const;

/**
 * Rodapé no desenho da Ticketmaster: fundo escuro, três colunas de links, a marca e,
 * na última faixa, redes sociais à esquerda e direitos e dados da empresa à direita.
 *
 * A linha "não é a produtora dos eventos" é nossa: num marketplace de revenda, é o que
 * separa a plataforma do organizador aos olhos de quem compra.
 *
 * CNPJ, endereço e redes sociais vêm de `config/institucional.ts` e, enquanto forem de
 * exemplo, só aparecem fora de produção.
 */
export function Footer() {
  const comDadosInstitucionais = mostrarDadosInstitucionais(DADOS_INSTITUCIONAIS_SAO_EXEMPLO, process.env.NODE_ENV);

  return (
    <footer className="bg-ink text-on-brand">
      <Container className="py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {GRUPOS.map((grupo) => (
            <nav key={grupo.titulo} aria-label={grupo.titulo}>
              {/* Rótulo, não título: o nome do grupo já está no aria-label do nav. */}
              <p className="font-heading font-semibold">{grupo.titulo}</p>
              <ul className="mt-4 space-y-3 text-sm">
                {grupo.links.map((link) => (
                  <li key={link.href}>
                    <TextLink href={link.href} tone="inverse">
                      {link.rotulo}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 space-y-3">
          <Logo width={132} asLink={false} tone="inverse" />
          <p className="max-w-md text-sm text-on-ink-muted">
            A Revende é uma plataforma de revenda entre pessoas e não é a produtora dos eventos anunciados.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-6 border-t border-line-inverse pt-8 md:flex-row md:items-end md:justify-between">
          {comDadosInstitucionais ? (
            <ul className="-ml-3 flex items-center gap-1" aria-label="Revende nas redes sociais">
              {REDES_SOCIAIS.map(({ rede, nome, href }) => (
                <li key={rede}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Revende no ${nome}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-brand text-on-brand transition-colors duration-fast hover:bg-line-inverse"
                  >
                    <Icon name={rede} size="md" />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <span />
          )}

          <div className="space-y-2 text-xs text-on-ink-muted md:text-right">
            <p className="flex flex-wrap gap-x-4 gap-y-1 md:justify-end">
              <TextLink href={ROUTES.politicaDeCookies} tone="inverse">
                Preferências de cookies
              </TextLink>
              <span className="text-on-brand">© {new Date().getFullYear()} Revende.</span>
            </p>
            {comDadosInstitucionais && (
              <>
                <p className="uppercase">
                  {EMPRESA.razaoSocial} – CNPJ {EMPRESA.cnpj}
                </p>
                <p>{EMPRESA.endereco}</p>
              </>
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}
