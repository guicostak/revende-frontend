import { ROUTES } from '@/common/constants';
import { Container, Logo, TextLink } from '@/components/ui';
import { PaymentProtection } from '@/components/trust';

const FOOTER_LINKS = [
  { label: 'Entrar', href: ROUTES.login },
  { label: 'Criar conta', href: ROUTES.register },
  { label: 'Anunciar ingresso', href: ROUTES.createListing },
];

/** Rodapé em faixa cinza: fecha a página no mesmo tom das faixas de apoio. */
export function Footer() {
  return (
    <footer className="border-t border-line bg-surface-tint py-12">
      <Container className="grid gap-8 md:grid-cols-3">
        <div className="space-y-2">
          <Logo width={110} asLink={false} />
          <p className="text-sm text-muted">Revenda de ingressos entre pessoas.</p>
        </div>

        <nav aria-label="Rodapé">
          <ul className="space-y-2 text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <TextLink href={link.href} tone="muted">
                  {link.label}
                </TextLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-2">
          <PaymentProtection variant="notice" />
          <p className="text-sm text-muted">© {new Date().getFullYear()} Revende</p>
        </div>
      </Container>
    </footer>
  );
}
