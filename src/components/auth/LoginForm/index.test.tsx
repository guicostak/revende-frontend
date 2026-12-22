import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/services';
import type { AuthResponse, LoginPayload } from '@/types';

const setSession = vi.fn();
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ setSession }) }));

const login = vi.fn<(payload: LoginPayload) => Promise<AuthResponse>>();
vi.mock('@/services', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services')>();
  return { ...actual, authService: { ...actual.authService, login: (p: LoginPayload) => login(p) } };
});

const { LoginForm } = await import('.');

const SESSAO = { token: 'a', refreshToken: 'r' } as unknown as AuthResponse;
const CREDENCIAL_ERRADA = 'E-mail ou senha incorretos. Confira os dados e tente novamente.';

function renderizar(initialEmail?: string) {
  const onSuccess = vi.fn();
  const onSwitchToRegister = vi.fn();
  render(<LoginForm onSuccess={onSuccess} onSwitchToRegister={onSwitchToRegister} initialEmail={initialEmail} />);
  return { onSuccess, onSwitchToRegister };
}

function preencher({ email = 'maria@exemplo.com', senha = 'segredo123' } = {}) {
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: senha } });
}

const botaoEntrar = () => screen.getByRole('button', { name: 'Entrar' });

describe('LoginForm', () => {
  beforeEach(() => {
    login.mockReset();
    setSession.mockReset();
  });

  it('chega com o foco no e-mail e os campos que o gerenciador de senha reconhece', () => {
    renderizar();

    expect(screen.getByLabelText('E-mail')).toHaveFocus();
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'current-password');
  });

  it('vindo do cadastro, chega com o e-mail preenchido e o foco na senha', () => {
    renderizar('maria@exemplo.com');

    expect(screen.getByLabelText('E-mail')).toHaveValue('maria@exemplo.com');
    expect(screen.getByLabelText('Senha')).toHaveFocus();
  });

  it('vazio, aponta os dois campos e não chama a API', () => {
    renderizar();
    fireEvent.click(botaoEntrar());

    expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription('Digite o seu e-mail para entrar.');
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Digite a sua senha para entrar.');
    expect(login).not.toHaveBeenCalled();
  });

  it.each([
    ['sem domínio', 'maria@'],
    ['sem ponto no domínio', 'maria@exemplo'],
    ['com espaço no meio', 'maria souza@exemplo.com'],
  ])('recusa e-mail %s antes de ir à API', (_, email) => {
    renderizar();
    preencher({ email });
    fireEvent.click(botaoEntrar());

    expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription(
      'Informe um e-mail válido, como voce@exemplo.com.',
    );
    expect(login).not.toHaveBeenCalled();
  });

  it('corrigir o campo apaga o erro dele, e só dele', () => {
    renderizar();
    fireEvent.click(botaoEntrar());

    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'm' } });

    expect(screen.getByLabelText('E-mail')).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Digite a sua senha para entrar.');
  });

  it('envia o e-mail sem os espaços das pontas e a senha exatamente como foi digitada', async () => {
    login.mockResolvedValue(SESSAO);
    const { onSuccess } = renderizar();
    preencher({ email: '  Maria@Exemplo.com ', senha: ' Senha Com Espaço ' });
    fireEvent.click(botaoEntrar());

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(login).toHaveBeenCalledWith({ email: 'Maria@Exemplo.com', password: ' Senha Com Espaço ', rememberMe: false });
    expect(setSession).toHaveBeenCalledWith(SESSAO, false);
  });

  it('enquanto entra, trava o botão e troca o rótulo — dois cliques são um login só', async () => {
    let concluir: (valor: AuthResponse) => void = () => {};
    login.mockReturnValue(new Promise((resolve) => (concluir = resolve)));
    renderizar();
    preencher();
    const botao = botaoEntrar();
    fireEvent.click(botao);
    fireEvent.click(botao);

    const ocupado = await screen.findByRole('button', { name: 'Entrando...' });
    expect(ocupado).toBeDisabled();
    expect(ocupado).toHaveAttribute('aria-busy', 'true');
    expect(login).toHaveBeenCalledTimes(1);

    concluir(SESSAO);
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeEnabled();
  });

  it('credencial errada não diz qual dos dois errou, e não cria sessão', async () => {
    login.mockRejectedValue(new ApiError('E-mail ou senha inválidos.', 401));
    const { onSuccess } = renderizar();
    preencher();
    fireEvent.click(botaoEntrar());

    expect(await screen.findByRole('alert')).toHaveTextContent(CREDENCIAL_ERRADA);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(setSession).not.toHaveBeenCalled();
  });

  it('depois do erro, a nova tentativa limpa o aviso antigo e entra', async () => {
    login.mockRejectedValueOnce(new ApiError('E-mail ou senha inválidos.', 401)).mockResolvedValueOnce(SESSAO);
    const { onSuccess } = renderizar();
    preencher();
    fireEvent.click(botaoEntrar());
    await screen.findByRole('alert');

    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'segredo-certo' } });
    fireEvent.click(botaoEntrar());

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('sem conexão, pede para conferir a internet', async () => {
    login.mockRejectedValue(new TypeError('Failed to fetch'));
    renderizar();
    preencher();
    fireEvent.click(botaoEntrar());

    expect(await screen.findByRole('alert')).toHaveTextContent(/Verifique sua internet/);
  });

  it('recuperar senha e Google aparecem, mas desabilitados até existirem', () => {
    renderizar();

    expect(screen.getByRole('button', { name: /Esqueceu a senha/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Continuar com Google/ })).toBeDisabled();
  });

  it('"Criar conta" troca para o cadastro levando o e-mail já digitado', () => {
    const { onSwitchToRegister } = renderizar();
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: ' maria@exemplo.com ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect(onSwitchToRegister).toHaveBeenCalledWith('maria@exemplo.com');
  });

  it('"Manter conectado" começa desmarcado; marcado, vai para a API e para a sessão', async () => {
    login.mockResolvedValue(SESSAO);
    const { onSuccess } = renderizar();
    const caixa = screen.getByRole('checkbox', { name: 'Manter conectado' });
    expect(caixa).not.toBeChecked();

    preencher();
    fireEvent.click(caixa);
    fireEvent.click(botaoEntrar());

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(login).toHaveBeenCalledWith(expect.objectContaining({ rememberMe: true }));
    expect(setSession).toHaveBeenCalledWith(SESSAO, true);
  });

  it('senha só com espaços é recusada antes de ir à API', () => {
    renderizar();
    preencher({ senha: '      ' });
    fireEvent.click(botaoEntrar());

    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Digite a sua senha para entrar.');
    expect(login).not.toHaveBeenCalled();
  });

  it('com erro no formulário, o foco vai para o primeiro campo errado', async () => {
    renderizar();
    preencher({ email: 'maria@' });
    fireEvent.click(botaoEntrar());

    await waitFor(() => expect(screen.getByLabelText('E-mail')).toHaveFocus());
  });

  it('com a senha errada, o foco volta para a senha', async () => {
    login.mockRejectedValue(new ApiError('E-mail ou senha inválidos.', 401));
    renderizar();
    preencher();
    fireEvent.click(botaoEntrar());

    await screen.findByRole('alert');
    await waitFor(() => expect(screen.getByLabelText('Senha')).toHaveFocus());
  });

  it('tentativas demais pedem para tentar mais tarde, sem cronômetro', async () => {
    login.mockRejectedValue(new ApiError('Muitas tentativas de entrar. Espere 15 minutos.', 429));
    renderizar();
    preencher();
    fireEvent.click(botaoEntrar());

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Muitas tentativas de entrar. Tente novamente mais tarde.');
    expect(alerta).not.toHaveTextContent('minutos');
  });

  it('o link do rodapé tem altura de alvo de toque', () => {
    renderizar();
    // O jsdom não aplica CSS: aqui a classe é o contrato (44px no celular).
    expect(screen.getByRole('button', { name: 'Criar conta' })).toHaveClass('min-h-11');
  });
});
