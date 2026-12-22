import { PASSWORD_RULES } from '@/common/constants';
import { isValidEmail } from '@/common/utils';
import { ApiError } from '@/services';

// `type` e não `interface`: o `useForm` exige `Record<string, string>`.
export type RegisterValues = {
  name: string;
  email: string;
  password: string;
};

export type RegisterFieldErrors = Partial<Record<keyof RegisterValues, string>>;

export const EMAIL_TAKEN_MESSAGE = 'Já existe uma conta com este e-mail.';

/**
 * Valida o cadastro antes de ir à API, com uma mensagem por campo — o mesmo
 * comportamento do login, no lugar do balão nativo do navegador.
 */
export function validateRegister({ name, email, password }: RegisterValues): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};
  const trimmedEmail = email.trim();

  if (!name.trim()) errors.name = 'Digite o seu nome.';

  if (!trimmedEmail) errors.email = 'Digite o seu e-mail.';
  else if (!isValidEmail(trimmedEmail)) errors.email = 'Informe um e-mail válido, como voce@exemplo.com.';

  if (password.length < PASSWORD_RULES.minLength) {
    errors.password = `Crie uma senha com pelo menos ${PASSWORD_RULES.minLength} caracteres.`;
  }

  return errors;
}

/** 409 do cadastro: o e-mail já tem conta — o formulário oferece entrar com ele. */
export function isEmailTaken(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409;
}

/**
 * Traduz a falha do cadastro. Erro que não é `ApiError` é falha de rede: o `fetch`
 * nem chegou a ter resposta.
 */
export function registerErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 409) return EMAIL_TAKEN_MESSAGE;
    return error.message || 'Não foi possível criar a conta agora. Tente novamente em instantes.';
  }
  return 'Não foi possível conectar agora. Verifique sua internet e tente novamente.';
}
