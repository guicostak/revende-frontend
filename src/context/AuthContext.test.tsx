import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { browserSessionMarker } from '@/common/utils/storage';
import { authService } from '@/services/authService';
import { session } from '@/services/session';
import { AuthProvider, useAuth } from './AuthContext';

function QuemEstaLogado() {
  const { user, loading, logout, signedOutByUser } = useAuth();
  if (loading) return <p>carregando</p>;
  return (
    <>
      <p>{user ? `logada: ${user.name}` : signedOutByUser ? 'saiu' : 'ninguém'}</p>
      <button onClick={logout}>Sair</button>
    </>
  );
}

const SESSAO = { token: 'a', refreshToken: 'r', userId: 7, name: 'Ana', email: 'ana@exemplo.com' };

describe('AuthProvider', () => {
  beforeEach(() => window.localStorage.clear());

  it('restaura a sessão salva', async () => {
    session.save(SESSAO);
    render(<AuthProvider><QuemEstaLogado /></AuthProvider>);
    expect(await screen.findByText('logada: Ana')).toBeInTheDocument();
  });

  it('sai sozinho quando a sessão é encerrada fora do React (refresh recusado)', async () => {
    session.save(SESSAO);
    render(<AuthProvider><QuemEstaLogado /></AuthProvider>);
    await screen.findByText('logada: Ana');

    act(() => session.clear());

    expect(screen.getByText('ninguém')).toBeInTheDocument();
  });

  it('"Sair" revoga a sessão no servidor e marca que foi a pessoa quem saiu', async () => {
    const logout = vi.spyOn(authService, 'logout').mockResolvedValue(undefined);
    session.save(SESSAO, true);
    render(<AuthProvider><QuemEstaLogado /></AuthProvider>);
    await screen.findByText('logada: Ana');

    act(() => screen.getByRole('button', { name: 'Sair' }).click());

    expect(screen.getByText('saiu')).toBeInTheDocument();
    expect(logout).toHaveBeenCalledWith('r');
    expect(session.refreshToken()).toBeNull();
  });

  it('sem "manter conectado", ao voltar com o navegador fechado a sessão é descartada e revogada', async () => {
    const logout = vi.spyOn(authService, 'logout').mockResolvedValue(undefined);
    session.save(SESSAO, false);
    browserSessionMarker.remove();

    render(<AuthProvider><QuemEstaLogado /></AuthProvider>);

    expect(await screen.findByText('ninguém')).toBeInTheDocument();
    expect(logout).toHaveBeenCalledWith('r');
  });
});
