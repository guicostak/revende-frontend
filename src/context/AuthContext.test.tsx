import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { session } from '@/services/session';
import { AuthProvider, useAuth } from './AuthContext';

function QuemEstaLogado() {
  const { user, loading } = useAuth();
  if (loading) return <p>carregando</p>;
  return <p>{user ? `logada: ${user.name}` : 'ninguém'}</p>;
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
});
