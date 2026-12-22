/**
 * Régua de senha. Espelha `RegisterRequest`/`ResetPasswordRequest` do backend
 * (6 a 72 caracteres — 72 é o limite do BCrypt). Mudou lá, muda aqui.
 */
export const PASSWORD_RULES = {
  minLength: 6,
  maxLength: 72,
} as const;
