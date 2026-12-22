'use client';

import { ROUTES } from '@/common/constants';
import { ForgotPasswordButton, GoogleSignInButton } from '@/components/auth';
import { PaymentProtection } from '@/components/trust';
import { Alert, Button, FormCard, PasswordTextfield, Textfield, TextLink } from '@/components/ui';
import { useLoginHook } from './hooks/useLoginHook';

export default function LoginPage() {
  const { values, handleChange, handleSubmit, fieldErrors, error, submitting } = useLoginHook();

  return (
    <FormCard
      title="Entrar"
      description="Bem-vindo de volta à Revende."
      notice={<PaymentProtection variant="notice" />}
      aside={<PaymentProtection />}
      footer={
        <>
          Não tem conta? <TextLink href={ROUTES.register}>Criar conta</TextLink>
        </>
      }
    >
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
    </FormCard>
  );
}
