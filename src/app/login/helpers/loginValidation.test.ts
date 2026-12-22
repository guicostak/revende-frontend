import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services';
import { loginErrorMessage, validateLogin } from './loginValidation';

describe('validateLogin', () => {
  it('pede e-mail e senha quando estão vazios', () => {
    expect(validateLogin({ email: '  ', password: '' })).toEqual({
      email: 'Digite o seu e-mail para entrar.',
      password: 'Digite a sua senha para entrar.',
    });
  });

  it('recusa e-mail sem formato, com exemplo do formato certo', () => {
    expect(validateLogin({ email: 'maria@', password: 'x' }).email).toBe(
      'Informe um e-mail válido, como voce@exemplo.com.',
    );
  });

  it('aceita e-mail com espaços nas pontas', () => {
    expect(validateLogin({ email: ' maria@exemplo.com ', password: 'segredo' })).toEqual({});
  });
});

describe('loginErrorMessage', () => {
  it('401 vira credencial incorreta, sem dizer se o e-mail existe', () => {
    expect(loginErrorMessage(new ApiError('Credenciais inválidas', 401))).toBe(
      'E-mail ou senha incorretos. Confira os dados e tente novamente.',
    );
  });

  it('falha de rede (fetch sem resposta) vira problema de conexão', () => {
    expect(loginErrorMessage(new TypeError('fetch failed'))).toMatch(/Não foi possível conectar/);
  });

  it('outro erro da API mantém a mensagem dela', () => {
    expect(loginErrorMessage(new ApiError('Conta bloqueada', 423))).toBe('Conta bloqueada');
  });
});
