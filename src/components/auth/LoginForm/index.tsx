'use client';

import { Alert, Button, Checkbox, PasswordTextfield, Textfield, TextLink } from '@/components/ui';
import { ForgotPasswordButton } from '../ForgotPasswordButton';
import { GoogleSignInButton } from '../GoogleSignInButton';
import { useLoginFormHook } from './hooks/useLoginFormHook';

interface LoginFormProps {
  /** Depois de entrar: fechar o modal, seguir para a página pedida... */
  onSuccess: () => void;
  /** "Criar conta": no modal troca o conteúdo; na página, navega. Recebe o e-mail já digitado. */
  onSwitchToRegister: (email?: string) => void;
  /** E-mail já preenchido — vindo do cadastro com e-mail que já tem conta. */
  initialEmail?: string;
}

/** Formulário de login. Mesmo formulário no modal do header e na página `/login`. */
export function LoginForm({ onSuccess, onSwitchToRegister, initialEmail }: LoginFormProps) {
  const {
    formRef,
    values,
    rememberMe,
    handleChange,
    handleRememberMeChange,
    handleSubmit,
    fieldErrors,
    error,
    submitting,
  } = useLoginFormHook(onSuccess, initialEmail);

  return (
    <div>
      {/* `noValidate`: as mensagens vêm do hook, no lugar do balão nativo do navegador. */}
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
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
        {/* Desmarcado, a sessão acaba ao fechar o navegador; marcado, dura 30 dias desde o último uso. */}
        <div className="-mt-2 flex flex-wrap items-center justify-between gap-x-4">
          <Checkbox label="Manter conectado" name="rememberMe" checked={rememberMe} onChange={handleRememberMeChange} />
          <ForgotPasswordButton />
        </div>

        {error && <Alert>{error}</Alert>}

        <Button type="submit" fullWidth size="lg" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>

      <p className="my-4 text-center text-sm text-muted">ou</p>
      <GoogleSignInButton />

      <p className="mt-4 text-center text-sm text-muted">
        Não tem conta?{' '}
        {/* Altura de 44px: no celular, o link do rodapé é alvo de toque como um botão. */}
        <TextLink onClick={() => onSwitchToRegister(values.email.trim() || undefined)} className="inline-flex min-h-11 items-center">
          Criar conta
        </TextLink>
      </p>
    </div>
  );
}
