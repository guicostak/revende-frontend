import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services';
import { EMAIL_TAKEN_MESSAGE, isEmailTaken, registerErrorMessage, validateRegister } from './registerValidation';

describe('validateRegister', () => {
  it('pede nome, e-mail e senha quando estão vazios', () => {
    expect(validateRegister({ name: ' ', email: '', password: '' })).toEqual({
      name: 'Digite o seu nome.',
      email: 'Digite o seu e-mail.',
      password: 'Crie uma senha com pelo menos 6 caracteres.',
    });
  });

  it('recusa e-mail sem formato e senha curta', () => {
    expect(validateRegister({ name: 'Maria', email: 'maria@', password: '123' })).toEqual({
      email: 'Informe um e-mail válido, como voce@exemplo.com.',
      password: 'Crie uma senha com pelo menos 6 caracteres.',
    });
  });

  it('aceita o cadastro completo', () => {
    expect(validateRegister({ name: 'Maria', email: ' maria@exemplo.com ', password: '123456' })).toEqual({});
  });
});

describe('registerErrorMessage', () => {
  it('409 vira e-mail já cadastrado', () => {
    const error = new ApiError('Conflict', 409);
    expect(isEmailTaken(error)).toBe(true);
    expect(registerErrorMessage(error)).toBe(EMAIL_TAKEN_MESSAGE);
  });

  it('outro erro da API mantém a mensagem dela', () => {
    expect(registerErrorMessage(new ApiError('Telefone inválido', 400))).toBe('Telefone inválido');
    expect(isEmailTaken(new ApiError('x', 400))).toBe(false);
  });

  it('falha de rede pede para conferir a internet', () => {
    expect(registerErrorMessage(new TypeError('Failed to fetch'))).toMatch(/internet/);
  });
});
