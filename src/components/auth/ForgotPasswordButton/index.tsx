import { Badge } from '@/components/ui';

/**
 * Recuperação de senha. O backend já tem as rotas; as telas ficaram para depois.
 * Desabilitado com "Em breve" pelo mesmo motivo do `GoogleSignInButton`.
 */
export function ForgotPasswordButton() {
  return (
    <button
      type="button"
      disabled
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted disabled:cursor-not-allowed"
    >
      Esqueceu a senha?
      <Badge tone="neutral">Em breve</Badge>
    </button>
  );
}
