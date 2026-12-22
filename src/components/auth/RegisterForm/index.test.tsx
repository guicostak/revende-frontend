import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/services';
import type { AuthResponse, RegisterPayload } from '@/types';

const setSession = vi.fn();
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ setSession }) }));

const register = vi.fn<(payload: RegisterPayload) => Promise<AuthResponse>>();
vi.mock('@/services', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services')>();
  return { ...actual, authService: { ...actual.authService, register: (p: RegisterPayload) => register(p) } };
});

const { RegisterForm } = await import('.');

const SESSAO = { accessToken: 'a', refreshToken: 'r' } as unknown as AuthResponse;

function renderizar() {
  const onSuccess = vi.fn();
  const onSwitchToLogin = vi.fn();
  render(<RegisterForm onSuccess={onSuccess} onSwitchToLogin={onSwitchToLogin} />);
  return { onSuccess, onSwitchToLogin };
}

function preencher({ nome = 'Maria Souza', email = 'maria@exemplo.com', senha = 'segredo123' } = {}) {
  fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: nome } });
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: senha } });
}

const enviar = () => fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

describe('RegisterForm', () => {
  beforeEach(() => {
    register.mockReset();
    setSession.mockReset();
  });

  it('chega com o foco no nome e os campos que o gerenciador de senha reconhece', () => {
    renderizar();

    expect(screen.getByLabelText('Nome completo')).toHaveFocus();
    expect(screen.getByLabelText('Nome completo')).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'new-password');
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Mínimo de 6 caracteres');
  });

  it('vazio, aponta os três campos e não chama a API', () => {
    renderizar();
    enviar();

    expect(screen.getByLabelText('Nome completo')).toHaveAccessibleDescription('Digite o seu nome.');
    expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription('Digite o seu e-mail.');
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Crie uma senha com pelo menos 6 caracteres.');
    expect(screen.getByLabelText('Nome completo')).toHaveAttribute('aria-invalid', 'true');
    expect(register).not.toHaveBeenCalled();
  });

  it.each([
    ['nome só com espaços', { nome: '    ' }, 'Nome completo', 'Digite o seu nome.'],
    ['e-mail sem domínio', { email: 'maria@' }, 'E-mail', 'Informe um e-mail válido, como voce@exemplo.com.'],
    ['e-mail sem ponto no domínio', { email: 'maria@exemplo' }, 'E-mail', 'Informe um e-mail válido, como voce@exemplo.com.'],
    ['e-mail com espaço no meio', { email: 'maria souza@exemplo.com' }, 'E-mail', 'Informe um e-mail válido, como voce@exemplo.com.'],
    ['e-mail com dois @', { email: 'maria@@exemplo.com' }, 'E-mail', 'Informe um e-mail válido, como voce@exemplo.com.'],
    ['senha com 5 caracteres', { senha: '12345' }, 'Senha', 'Crie uma senha com pelo menos 6 caracteres.'],
  ])('recusa %s antes de ir à API', (_, campos, rotulo, mensagem) => {
    renderizar();
    preencher(campos);
    enviar();

    expect(screen.getByLabelText(rotulo)).toHaveAccessibleDescription(mensagem);
    expect(register).not.toHaveBeenCalled();
  });

  it('corrigir o campo apaga o erro dele, e só dele', () => {
    renderizar();
    enviar();

    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'M' } });

    expect(screen.getByLabelText('Nome completo')).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription('Digite o seu e-mail.');
  });

  it('envia nome e e-mail sem os espaços das pontas, e a senha como foi digitada', async () => {
    register.mockResolvedValue(SESSAO);
    const { onSuccess } = renderizar();
    preencher({ nome: '  Maria Souza  ', email: '  Maria@Exemplo.com ', senha: ' senha com espaço ' });
    enviar();

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    // A caixa do e-mail vai como digitada: quem normaliza é a API.
    expect(register).toHaveBeenCalledWith({
      name: 'Maria Souza',
      email: 'Maria@Exemplo.com',
      password: ' senha com espaço ',
    });
    expect(setSession).toHaveBeenCalledWith(SESSAO);
  });

  it.each([
    ['acento, til e emoji no nome', { nome: 'José Ñandú 🎟️' }],
    ['alias com + no e-mail', { email: 'maria+revende@exemplo.com' }],
    ['senha de exatamente 6 caracteres', { senha: '123456' }],
  ])('aceita %s', async (_, campos) => {
    register.mockResolvedValue(SESSAO);
    const { onSuccess } = renderizar();
    preencher(campos);
    enviar();

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
  });

  it('enquanto cria, trava o botão e troca o rótulo — dois cliques são um cadastro só', async () => {
    let concluir: (valor: AuthResponse) => void = () => {};
    register.mockReturnValue(new Promise((resolve) => (concluir = resolve)));
    renderizar();
    preencher();
    const botao = screen.getByRole('button', { name: 'Criar conta' });
    fireEvent.click(botao);
    fireEvent.click(botao);

    await screen.findByRole('button', { name: 'Criando...' });
    expect(botao).toBeDisabled();
    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(register).toHaveBeenCalledTimes(1);

    concluir(SESSAO);
    expect(await screen.findByRole('button', { name: 'Criar conta' })).toBeEnabled();
  });

  it('e-mail já cadastrado oferece entrar com o e-mail digitado, sem os espaços', async () => {
    register.mockRejectedValue(new ApiError('Já existe uma conta com este e-mail.', 409));
    const { onSuccess, onSwitchToLogin } = renderizar();
    preencher({ email: ' maria@exemplo.com ' });
    enviar();

    expect(await screen.findByRole('alert')).toHaveTextContent('Já existe uma conta com este e-mail.');
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com este e-mail' }));

    expect(onSwitchToLogin).toHaveBeenCalledWith('maria@exemplo.com');
    expect(onSuccess).not.toHaveBeenCalled();
    expect(setSession).not.toHaveBeenCalled();
  });

  it('sem conexão, pede para conferir a internet e deixa tentar de novo', async () => {
    register.mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(SESSAO);
    const { onSuccess } = renderizar();
    preencher();
    enviar();

    expect(await screen.findByRole('alert')).toHaveTextContent(/internet/);
    expect(screen.queryByRole('button', { name: 'Entrar com este e-mail' })).not.toBeInTheDocument();

    enviar();
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('"Entrar" no rodapé troca para o login sem e-mail', () => {
    const { onSwitchToLogin } = renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(onSwitchToLogin).toHaveBeenCalledWith();
  });
});
