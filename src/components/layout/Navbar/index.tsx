'use client';

import { Suspense } from 'react';
import { ROUTES } from '@/common/constants';
import { useAuthModal } from '@/components/auth';
import { CityPicker, ListingSearchField } from '@/components/listing';
import { Button, ButtonLink, Container, Logo } from '@/components/ui';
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
 * Controles em `size="adaptive"` — 44px no toque, 36px no desktop, na altura da busca — e a barra com respiro (`py-4` no celular, 96px de altura mínima no desktop): com
 * 36px no desktop o header ficava espremido. A busca tem largura máxima para não
 * atravessar a tela inteira.
 */
export function Navbar() {
  const { user, isAuthenticated, handleLogout } = useNavbarHook();
  const { openAuthModal } = useAuthModal();

  return (
    <header className="sticky top-0 z-header border-b border-line bg-surface">
      <Container className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 lg:min-h-24 lg:flex-nowrap lg:gap-8 lg:py-0">
        {/* 132px no desktop; 112px no celular, onde logo, "Entrar" e "Quero vender" dividem 375px. */}
        <Logo width={132} priority className="w-28 lg:w-33" />

        {/*
          A busca lê `useSearchParams`, que exige um boundary de Suspense. O fallback
          tem a altura do campo para o header não pular quando a ilha hidrata.
          Ordem: logo, busca e cidade — a cidade à direita do campo, no celular e no desktop.
        */}
        <div className="order-last flex w-full items-center gap-2 lg:order-none lg:max-w-xl lg:flex-1">
          <Suspense fallback={<div className="h-11 flex-1 rounded-brand bg-surface-muted lg:h-9" />}>
            <div className="min-w-0 flex-1">
              <ListingSearchField />
            </div>
            <div className="shrink-0">
              <CityPicker />
            </div>
          </Suspense>
        </div>

        <nav aria-label="Principal" className="ml-auto flex items-center gap-2">
          {/* Entrar e criar conta abrem o modal sobre a página, sem tirar a pessoa dela. */}
          {!isAuthenticated && (
            <Button variant="ghost" size="adaptive" onClick={() => openAuthModal('login')}>
              Entrar
            </Button>
          )}
          {/*
            Sem sessão, "Quero vender" abre o cadastro e, criada a conta, segue para
            /anunciar: mandá-lo direto para lá só o faria ser barrado pelo login.
          */}
          {isAuthenticated ? (
            <ButtonLink href={ROUTES.createListing} size="adaptive">
              Quero vender
            </ButtonLink>
          ) : (
            <Button size="adaptive" onClick={() => openAuthModal('register', { redirectTo: ROUTES.createListing })}>
              Quero vender
            </Button>
          )}
          {isAuthenticated && user && <AccountMenu name={user.name} onLogout={handleLogout} />}
        </nav>
      </Container>
    </header>
  );
}
