import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/meus-anuncios',
}));

let auth = { user: null as { name: string } | null, loading: false, signedOutByUser: false };
vi.mock('@/context/AuthContext', () => ({ useAuth: () => auth }));

const { useRequireAuth } = await import('./useRequireAuth');

function PaginaProtegida() {
  const { checking } = useRequireAuth();
  return <p>{checking ? 'conferindo' : 'conteúdo'}</p>;
}

describe('useRequireAuth', () => {
  beforeEach(() => replace.mockReset());

  it('sem sessão, manda para o login com a página atual como destino', () => {
    auth = { user: null, loading: false, signedOutByUser: false };
    render(<PaginaProtegida />);

    expect(replace).toHaveBeenCalledWith('/login?destino=%2Fmeus-anuncios');
  });

  it('quem acabou de clicar em "Sair" vai para a home, não para o login', () => {
    auth = { user: null, loading: false, signedOutByUser: true };
    render(<PaginaProtegida />);

    expect(replace).toHaveBeenCalledWith('/');
  });

  it('enquanto lê a sessão, não manda para lugar nenhum', () => {
    auth = { user: null, loading: true, signedOutByUser: false };
    render(<PaginaProtegida />);

    expect(replace).not.toHaveBeenCalled();
  });

  it('com sessão, mostra a página', () => {
    auth = { user: { name: 'Ana' }, loading: false, signedOutByUser: false };
    const { getByText } = render(<PaginaProtegida />);

    expect(getByText('conteúdo')).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
