import { isValidEmail } from '@/common/utils';
import { ApiError } from '@/services';

// `type` e não `interface`: o `useForm` exige `Record<string, string>`, e
// interface não é atribuível a tipo com assinatura de índice.
export type LoginValues = {
  email: string;
  password: string;
};

export type LoginFieldErrors = Partial<Record<keyof LoginValues, string>>;

/**
 * Valida o formulário antes de ir à API, com uma mensagem por campo. Substitui
 * o balão nativo do navegador, que não segue a identidade e some sozinho.
 */
export function validateLogin({ email, password }: LoginValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const trimmed = email.trim();

  if (!trimmed) errors.email = 'Digite o seu e-mail para entrar.';
  else if (!isValidEmail(trimmed)) errors.email = 'Informe um e-mail válido, como voce@exemplo.com.';

  // Só espaços nunca é senha: o cadastro não aceita. Melhor dizer aqui do que ir à API
  // e voltar com um erro genérico.
  if (!password.trim()) errors.password = 'Digite a sua senha para entrar.';

  return errors;
}

/**
 * Traduz a falha do login para o que a pessoa pode fazer a respeito.
 *
 * 401 é credencial errada — a mensagem não diz qual dos dois, para não revelar
 * se o e-mail tem conta. Erro que não é `ApiError` é falha de rede: o `fetch`
 * nem chegou a ter resposta.
 */
export function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'E-mail ou senha incorretos. Confira os dados e tente novamente.';
    // Sem dizer quanto falta: quem esqueceu a senha só precisa saber que é para tentar
    // depois, e quem está adivinhando não ganha cronômetro. Mesma frase da API.
    if (error.status === 429) return 'Muitas tentativas de entrar. Tente novamente mais tarde.';
    return error.message || 'Não foi possível entrar agora. Tente novamente em instantes.';
  }
  return 'Não foi possível conectar agora. Verifique sua internet e tente novamente.';
}
