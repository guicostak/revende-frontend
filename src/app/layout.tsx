import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { jsonLdGraph, organizationJsonLd, websiteJsonLd } from '@/common/utils';
import { Footer, Navbar } from '@/components/layout';
import { JsonLd } from '@/components/seo';
import { SITE } from '@/config';
import { AuthModalProvider } from '@/components/auth';
import { AuthProvider } from '@/context/AuthContext';

// Só os pesos usados (títulos 700, display e preço 800). `next/font` hospeda o arquivo
// junto do site: sem requisição ao Google e sem salto de layout na troca da fonte.
const headingFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  // Necessário para o Next resolver URL absoluta em canonical e Open Graph.
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.defaultTitle,
    template: SITE.titleTemplate,
  },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: SITE.locale,
    title: SITE.defaultTitle,
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.defaultTitle,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={headingFont.variable}>
      <body className="flex min-h-screen flex-col bg-surface">
        <JsonLd data={jsonLdGraph(organizationJsonLd(), websiteJsonLd())} />
        <AuthProvider>
          <AuthModalProvider>
            <Navbar />
            {/* Sem Container aqui: cada página monta as próprias faixas com `<Section>`,
              que vão de ponta a ponta. Ver docs/design/direcao-visual.md. */}
            <main className="flex-1">{children}</main>
            <Footer />
          </AuthModalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
