import { EMAIL_MAX_LENGTH, NAME_MAX_LENGTH, PASSWORD_RULES } from '@/common/constants';
import { isValidEmail, utf8Length } from '@/common/utils';
import { ApiError } from '@/services';

// `type` e não `interface`: o `useForm` exige `Record<string, string>`.
export type RegisterValues = {
  name: string;
  email: string;
  password: string;
};

export type RegisterFieldErrors = Partial<Record<keyof RegisterValues, string>>;

export const EMAIL_TAKEN_MESSAGE = 'Já existe uma conta com este e-mail.';
export const FIELDS_TO_REVIEW_MESSAGE = 'Confira os campos destacados.';

/** Ordem dos campos na tela: o foco vai para o primeiro com erro. */
export const REGISTER_FIELD_ORDER: (keyof RegisterValues)[] = ['name', 'email', 'password'];

/**
 * Valida o cadastro antes de ir à API, com uma mensagem por campo — o mesmo
 * comportamento do login, no lugar do balão nativo do navegador. Os limites espelham
 * o backend: o que passa aqui, passa lá.
 */
export function validateRegister({ name, email, password }: RegisterValues): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName) errors.name = 'Digite o seu nome.';
  else if (trimmedName.length > NAME_MAX_LENGTH) errors.name = `Use no máximo ${NAME_MAX_LENGTH} caracteres no nome.`;

  if (!trimmedEmail) errors.email = 'Digite o seu e-mail.';
  else if (trimmedEmail.length > EMAIL_MAX_LENGTH) errors.email = 'Este e-mail é longo demais.';
  else if (!isValidEmail(trimmedEmail)) errors.email = 'Informe um e-mail válido, como voce@exemplo.com.';

  errors.password = passwordError(password);
  if (!errors.password) delete errors.password;

  return errors;
}

function passwordError(password: string): string | undefined {
  if (password.length < PASSWORD_RULES.minLength) {
    return `Crie uma senha com pelo menos ${PASSWORD_RULES.minLength} caracteres.`;
  }
  if (!password.trim()) return 'A senha não pode ser só espaços.';
  if (password.length > PASSWORD_RULES.maxLength) return `Use no máximo ${PASSWORD_RULES.maxLength} caracteres.`;
  // O BCrypt só lê 72 bytes: o resto seria ignorado, e outra senha com o mesmo começo entraria.
  if (utf8Length(password) > PASSWORD_RULES.maxBytes) {
    return 'A senha ficou longa demais: acentos e emojis ocupam mais espaço. Use uma mais curta.';
  }
  return undefined;
}

/**
 * Erros por campo que a API devolveu (400). O front valida o mesmo, mas se as regras
 * se desencontrarem a pessoa vê a mensagem no campo certo, e não um "inválido" genérico.
 */
export function serverFieldErrors(error: unknown): RegisterFieldErrors {
  if (!(error instanceof ApiError)) return {};
  const errors: RegisterFieldErrors = {};
  for (const field of REGISTER_FIELD_ORDER) {
    if (error.fields[field]) errors[field] = error.fields[field];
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
    if (Object.keys(serverFieldErrors(error)).length > 0) return FIELDS_TO_REVIEW_MESSAGE;
    return error.message || 'Não foi possível criar a conta agora. Tente novamente em instantes.';
  }
  return 'Não foi possível conectar agora. Verifique sua internet e tente novamente.';
}

/** Primeiro campo com erro, na ordem da tela. */
export function firstInvalidField(errors: RegisterFieldErrors): keyof RegisterValues | undefined {
  return REGISTER_FIELD_ORDER.find((field) => errors[field]);
}
