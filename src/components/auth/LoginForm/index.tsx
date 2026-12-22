'use client';

import { Alert, Button, PasswordTextfield, Textfield, TextLink } from '@/components/ui';
import { ForgotPasswordButton } from '../ForgotPasswordButton';
import { GoogleSignInButton } from '../GoogleSignInButton';
import { useLoginFormHook } from './hooks/useLoginFormHook';

interface LoginFormProps {
  /** Depois de entrar: fechar o modal, seguir para a página pedida... */
  onSuccess: () => void;
  /** "Criar conta": no modal troca o conteúdo; na página, navega. */
  onSwitchToRegister: () => void;
  /** E-mail já preenchido — vindo do cadastro com e-mail que já tem conta. */
  initialEmail?: string;
}

/** Formulário de login. Mesmo formulário no modal do header e na página `/login`. */
export function LoginForm({ onSuccess, onSwitchToRegister, initialEmail }: LoginFormProps) {
  const { values, handleChange, handleSubmit, fieldErrors, error, submitting } = useLoginFormHook(
    onSuccess,
    initialEmail,
  );

  return (
    <div>
      {/* `noValidate`: as mensagens vêm do hook, no lugar do balão nativo do navegador. */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Textfield
          label="E-mail"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          value={values.email}
          onChange={handleChange}
          error={fieldErrors.email}
          autoFocus={!initialEmail}
          required
        />
        <PasswordTextfield
          label="Senha"
          name="password"
          autoComplete="current-password"
          placeholder="Digite sua senha"
          value={values.password}
          onChange={handleChange}
          error={fieldErrors.password}
          // Com o e-mail preenchido, o que falta é a senha.
          autoFocus={Boolean(initialEmail)}
          required
        />
        <div className="-mt-2 flex justify-end">
          <ForgotPasswordButton />
        </div>

        {error && <Alert>{error}</Alert>}

        <Button type="submit" fullWidth size="lg" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>

      <p className="my-4 text-center text-sm text-muted">ou</p>
      <GoogleSignInButton />

      <p className="mt-6 text-center text-sm text-muted">
        Não tem conta? <TextLink onClick={onSwitchToRegister}>Criar conta</TextLink>
      </p>
    </div>
  );
}
