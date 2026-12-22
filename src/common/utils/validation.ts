/** Formato mínimo de e-mail: algo@algo.algo. A validação de verdade é da API. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Confere só o formato, antes de ir à API — evita a viagem para um erro óbvio. */
export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

/**
 * Destino depois de entrar, só se for uma página deste site: começa com uma `/` e não
 * com duas. `//outro.site` e `https://…` levariam a pessoa, já logada, para fora — o
 * clássico redirecionamento aberto, usado em phishing ("entre aqui e siga").
 */
export function safeRedirectPath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null;
  return value;
}

/** Tamanho em bytes UTF-8 — o que o BCrypt conta. Letra acentuada ocupa 2, emoji 4. */
export function utf8Length(value: string): number {
  return new TextEncoder().encode(value).length;
}
