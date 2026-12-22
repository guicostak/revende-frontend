import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '@/common/constants';

const navbarState = vi.hoisted(() => ({
  user: null as { name: string } | null,
  isAuthenticated: false,
}));

vi.mock('./hooks/useNavbarHook', () => ({
  useNavbarHook: () => ({ ...navbarState, handleLogout: vi.fn() }),
}));

// Busca e cidade leem a URL; aqui só importa o destino de "Quero vender".
vi.mock('@/components/listing', () => ({
  ListingSearchField: () => null,
  CityPicker: () => null,
}));

const { Navbar } = await import('./index');

// Sem CSS no jsdom os dois rótulos (curto e longo) entram no nome acessível.
function sellLink() {
  return screen.getByRole('link', { name: /quero vender/i });
}

describe('Navbar — "Quero vender"', () => {
  beforeEach(() => {
    navbarState.user = null;
    navbarState.isAuthenticated = false;
  });

  it('sem sessão leva ao cadastro, não ao login', () => {
    render(<Navbar />);
    expect(sellLink()).toHaveAttribute('href', ROUTES.register);
  });

  it('com sessão leva direto a anunciar', () => {
    navbarState.user = { name: 'Maria Souza' };
    navbarState.isAuthenticated = true;
    render(<Navbar />);
    expect(sellLink()).toHaveAttribute('href', ROUTES.createListing);
  });
});
