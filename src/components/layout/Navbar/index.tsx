'use client';

import { Suspense } from 'react';
import { ROUTES } from '@/common/constants';
import { CityPicker, ListingSearchField } from '@/components/listing';
import { ButtonLink, Container, Logo } from '@/components/ui';
import { AccountMenu } from '../AccountMenu';
import { useNavbarHook } from './hooks/useNavbarHook';

/**
 * Header do site: logo, busca, cidade e conta — os elementos do header do
 * projeto antigo, num layout só.
 *
 * Abaixo de `lg` a busca desce para uma linha própria de largura total (via
 * `order-last` + `w-full`); a partir de `lg` tudo cabe numa linha. É o mesmo
 * DOM nos três tamanhos — o antigo duplicava a marcação para mobile, tablet e
 * desktop e escondia duas delas.
 *
 * Controles em `size="adaptive"`: 44px no toque, 36px no desktop, onde a barra é
 * mais baixa e 44px deixava tudo estufado.
 */
export function Navbar() {
  const { user, isAuthenticated, handleLogout } = useNavbarHook();

  return (
    <header className="sticky top-0 z-header border-b border-line bg-surface/95 backdrop-blur">
      <Container className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2 lg:flex-nowrap lg:gap-6">
        <Logo width={112} priority />

        {/*
          Busca e cidade leem `useSearchParams`, que exige um boundary de
          Suspense. O fallback tem a altura do campo para o header não pular
          quando a ilha hidrata.
        */}
        <div className="order-last flex w-full items-center gap-2 lg:order-none lg:flex-1">
          <Suspense fallback={<div className="h-11 flex-1 rounded-brand bg-surface-muted lg:h-9" />}>
            <ListingSearchField />
            <CityPicker />
          </Suspense>
        </div>

        <nav aria-label="Principal" className="ml-auto flex items-center gap-2">
          {!isAuthenticated && (
            <ButtonLink href={ROUTES.login} variant="ghost" size="adaptive">
              Entrar
            </ButtonLink>
          )}
          {/*
            Sem sessão, "Quero vender" leva ao cadastro: quem quer vender e ainda
            não tem conta precisa criar uma, e mandá-lo a /anunciar só o faria
            ser redirecionado ao login.
          */}
          <ButtonLink href={isAuthenticated ? ROUTES.createListing : ROUTES.register} size="adaptive">
            Quero vender
          </ButtonLink>
          {isAuthenticated && user && <AccountMenu name={user.name} onLogout={handleLogout} />}
        </nav>
      </Container>
    </header>
  );
}
