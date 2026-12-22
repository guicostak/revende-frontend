'use client';

import { Alert, Button, PasswordTextfield, Textfield, TextLink } from '@/components/ui';
import { useRegisterFormHook } from './hooks/useRegisterFormHook';

interface RegisterFormProps {
  /** Depois de criar a conta: fechar o modal, seguir para a página pedida... */
  onSuccess: () => void;
  /**
   * "Entrar": no modal troca o conteúdo; na página, navega. Quando o e-mail já tem
   * conta, recebe o e-mail digitado, para o login já vir preenchido.
   */
  onSwitchToLogin: (email?: string) => void;
}

/** Formulário de cadastro. Mesmo formulário no modal do header e na página `/cadastro`. */
export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const { values, handleChange, handleSubmit, fieldErrors, error, emailTaken, submitting, minPasswordLength } =
    useRegisterFormHook(onSuccess);

  return (
    <div>
      {/* `noValidate`: as mensagens vêm do hook, no lugar do balão nativo do navegador. */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Textfield
          label="Nome completo"
          name="name"
          autoComplete="name"
          placeholder="Seu nome"
          value={values.name}
          onChange={handleChange}
          error={fieldErrors.name}
          autoFocus
          required
        />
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
          required
        />
        <PasswordTextfield
          label="Senha"
          name="password"
          autoComplete="new-password"
          placeholder="Crie uma senha"
          hint={`Mínimo de ${minPasswordLength} caracteres`}
          value={values.password}
          onChange={handleChange}
          error={fieldErrors.password}
          required
        />

        {/* E-mail já cadastrado não é beco sem saída: o caminho é entrar com ele. */}
        {error && (
          <Alert>
            {error}{' '}
            {emailTaken && (
              <TextLink onClick={() => onSwitchToLogin(values.email.trim())}>Entrar com este e-mail</TextLink>
            )}
          </Alert>
        )}

        <Button type="submit" fullWidth size="lg" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Criando...' : 'Criar conta'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Já tem conta? <TextLink onClick={() => onSwitchToLogin()}>Entrar</TextLink>
      </p>
    </div>
  );
}
