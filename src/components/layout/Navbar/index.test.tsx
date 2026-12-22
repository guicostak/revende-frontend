import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '@/common/constants';

const navbarState = vi.hoisted(() => ({
  user: null as { name: string } | null,
  isAuthenticated: false,
}));
const openAuthModal = vi.hoisted(() => vi.fn());

vi.mock('./hooks/useNavbarHook', () => ({
  useNavbarHook: () => ({ ...navbarState, handleLogout: vi.fn() }),
}));

vi.mock('@/components/auth', () => ({
  useAuthModal: () => ({ openAuthModal }),
}));

// A busca e a cidade leem a URL; aqui só importam "Entrar" e "Quero vender".
vi.mock('@/components/listing', () => ({
  ListingSearchField: () => null,
  CityPicker: () => null,
}));

const { Navbar } = await import('./index');

describe('Navbar — entrar e vender', () => {
  beforeEach(() => {
    navbarState.user = null;
    navbarState.isAuthenticated = false;
    openAuthModal.mockClear();
  });

  it('"Entrar" abre o modal de login, sem sair da página', () => {
    render(<Navbar />);
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(openAuthModal).toHaveBeenCalledWith('login');
  });

  it('sem sessão, "Quero vender" abre o cadastro e depois segue para anunciar', () => {
    render(<Navbar />);
    fireEvent.click(screen.getByRole('button', { name: /quero vender/i }));
    expect(openAuthModal).toHaveBeenCalledWith('register', { redirectTo: ROUTES.createListing });
  });

  it('com sessão, "Quero vender" leva direto a anunciar', () => {
    navbarState.user = { name: 'Maria Souza' };
    navbarState.isAuthenticated = true;
    render(<Navbar />);
    expect(screen.getByRole('link', { name: /quero vender/i })).toHaveAttribute('href', ROUTES.createListing);
    expect(screen.queryByRole('button', { name: 'Entrar' })).not.toBeInTheDocument();
  });
});
