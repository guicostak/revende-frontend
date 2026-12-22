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
    // Recém-cadastrada, a pessoa não escolheu "manter conectado": vale o padrão, desmarcado.
    expect(setSession).toHaveBeenCalledWith(SESSAO, false);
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

  it('"Entrar" no rodapé troca para o login levando o e-mail já digitado', () => {
    const { onSwitchToLogin } = renderizar();
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: ' maria@exemplo.com ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(onSwitchToLogin).toHaveBeenCalledWith('maria@exemplo.com');
  });

  it('"Entrar" sem e-mail digitado troca para o login vazio', () => {
    const { onSwitchToLogin } = renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(onSwitchToLogin).toHaveBeenCalledWith(undefined);
  });

  it('vindo do login, chega com o e-mail preenchido', () => {
    render(<RegisterForm onSuccess={vi.fn()} onSwitchToLogin={vi.fn()} initialEmail="maria@exemplo.com" />);

    expect(screen.getByLabelText('E-mail')).toHaveValue('maria@exemplo.com');
  });

  it.each([
    ['nome com 121 caracteres', { nome: 'a'.repeat(121) }, 'Nome completo', 'Use no máximo 120 caracteres no nome.'],
    ['senha só com espaços', { senha: '      ' }, 'Senha', 'A senha não pode ser só espaços.'],
    ['senha com 73 caracteres', { senha: 'x'.repeat(73) }, 'Senha', 'Use no máximo 72 caracteres.'],
    [
      'senha com 37 caracteres e 73 bytes',
      { senha: 'é'.repeat(36) + 'A' },
      'Senha',
      'A senha ficou longa demais: acentos e emojis ocupam mais espaço. Use uma mais curta.',
    ],
  ])('recusa %s com o mesmo limite do backend', (_, campos, rotulo, mensagem) => {
    renderizar();
    preencher(campos);
    enviar();

    expect(screen.getByLabelText(rotulo)).toHaveAccessibleDescription(mensagem);
    expect(register).not.toHaveBeenCalled();
  });

  it('aceita senha de exatamente 72 bytes, mesmo com acentos', async () => {
    register.mockResolvedValue(SESSAO);
    const { onSuccess } = renderizar();
    preencher({ senha: 'é'.repeat(36) });
    enviar();

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
  });

  it('erro de campo vindo da API aparece no campo, com o foco nele', async () => {
    register.mockRejectedValue(
      new ApiError('Alguns campos estão inválidos.', 400, { name: 'O nome deve ter no máximo 120 caracteres.' }),
    );
    renderizar();
    preencher();
    enviar();

    expect(await screen.findByText('Confira os campos destacados.')).toBeInTheDocument();
    expect(screen.getByLabelText('Nome completo')).toHaveAccessibleDescription(
      'O nome deve ter no máximo 120 caracteres.',
    );
    await waitFor(() => expect(screen.getByLabelText('Nome completo')).toHaveFocus());
  });

  it('vazio, o foco vai para o primeiro campo errado', async () => {
    renderizar();
    screen.getByRole('button', { name: 'Criar conta' }).focus();
    enviar();

    await waitFor(() => expect(screen.getByLabelText('Nome completo')).toHaveFocus());
  });
});
