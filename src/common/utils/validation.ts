/** Formato mínimo de e-mail: algo@algo.algo. A validação de verdade é da API. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Confere só o formato, antes de ir à API — evita a viagem para um erro óbvio. */
export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}
