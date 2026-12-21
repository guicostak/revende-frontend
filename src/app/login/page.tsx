'use client';

import { ROUTES } from '@/common/constants';
import { Alert, Button, FormCard, Textfield, TextLink } from '@/components/ui';
import { useLoginHook } from './hooks/useLoginHook';

export default function LoginPage() {
  const { values, handleChange, handleSubmit, error, submitting } = useLoginHook();

  return (
    <FormCard
      title="Entrar"
      description="Bem-vindo de volta à Revende."
      footer={
        <>
          Não tem conta? <TextLink href={ROUTES.register}>Criar conta</TextLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textfield
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          value={values.email}
          onChange={handleChange}
          required
        />
        <Textfield
          label="Senha"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••"
          value={values.password}
          onChange={handleChange}
          required
        />

        {error && <Alert>{error}</Alert>}

        <Button type="submit" fullWidth size="lg" disabled={submitting}>
          {submitting ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
    </FormCard>
  );
}
