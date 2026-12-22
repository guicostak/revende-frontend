import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/services';
import type { AuthView } from '.';

vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ setSession: vi.fn() }) }));

const register = vi.fn();
vi.mock('@/services', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services')>();
  return { ...actual, authService: { ...actual.authService, register: (...args: unknown[]) => register(...args) } };
});

const { AuthModal } = await import('.');

/** O modal de verdade, com a troca de tela ligada como no provider. */
function StatefulModal({ initial }: { initial: AuthView }) {
  const [view, setView] = useState<AuthView | null>(initial);
  return <AuthModal view={view} onViewChange={setView} onClose={() => setView(null)} onSuccess={() => {}} />;
}

describe('AuthModal', () => {
  it('mostra o login e troca para o cadastro no mesmo modal', () => {
    const onViewChange = vi.fn();
    render(<AuthModal view="login" onViewChange={onViewChange} onClose={() => {}} onSuccess={() => {}} />);

    expect(screen.getByRole('dialog', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(onViewChange).toHaveBeenCalledWith('register');
  });

  it('no cadastro, volta para o login', () => {
    const onViewChange = vi.fn();
    render(<AuthModal view="register" onViewChange={onViewChange} onClose={() => {}} onSuccess={() => {}} />);

    expect(screen.getByRole('dialog', { name: 'Criar conta' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nome completo')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(onViewChange).toHaveBeenCalledWith('login');
  });

  it('no cadastro, valida os campos sem ir à API', () => {
    render(<StatefulModal initial="register" />);
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect(screen.getByLabelText('Nome completo')).toHaveAccessibleDescription('Digite o seu nome.');
    expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription('Digite o seu e-mail.');
    expect(register).not.toHaveBeenCalled();
  });

  it('e-mail já cadastrado leva ao login com o e-mail preenchido', async () => {
    register.mockRejectedValueOnce(new ApiError('Já existe uma conta com este e-mail.', 409));
    render(<StatefulModal initial="register" />);

    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'Maria' } });
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'maria@exemplo.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'segredo123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    fireEvent.click(await screen.findByRole('button', { name: 'Entrar com este e-mail' }));

    expect(screen.getByRole('dialog', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveValue('maria@exemplo.com');
  });

  it('sem tela escolhida, fica fechado', () => {
    render(<AuthModal view={null} onViewChange={() => {}} onClose={() => {}} onSuccess={() => {}} />);
    expect(screen.queryByLabelText('E-mail')).not.toBeInTheDocument();
  });
});
