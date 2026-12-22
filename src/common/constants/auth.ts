/**
 * Régua do cadastro. Espelha `RegisterRequest`/`ResetPasswordRequest` do backend. Mudou
 * lá, muda aqui. A senha tem dois limites: 72 caracteres e 72 bytes — o BCrypt só lê os
 * primeiros 72 bytes, e letra acentuada ocupa 2, emoji 4.
 */
export const PASSWORD_RULES = {
  minLength: 6,
  maxLength: 72,
  maxBytes: 72,
} as const;

export const NAME_MAX_LENGTH = 120;
export const EMAIL_MAX_LENGTH = 320;

/** `id` do botão do menu da conta: depois de entrar pelo modal, o foco vai para ele. */
export const ACCOUNT_MENU_TRIGGER_ID = 'menu-da-conta';
