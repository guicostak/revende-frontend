'use client';

import { ROUTES } from '@/common/constants';
import { Alert, Button, FormCard, Textfield, TextLink } from '@/components/ui';
import { useCadastroHook } from './hooks/useCadastroHook';

export default function CadastroPage() {
  const { values, handleChange, handleSubmit, error, submitting, minPasswordLength } =
    useCadastroHook();

  return (
    <FormCard
      title="Criar conta"
      description="Comece a comprar e revender ingressos em minutos."
      footer={
        <>
          Já tem conta? <TextLink href={ROUTES.login}>Entrar</TextLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textfield
          label="Nome completo"
          name="name"
          autoComplete="name"
          placeholder="Seu nome"
          value={values.name}
          onChange={handleChange}
          required
        />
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
          autoComplete="new-password"
          hint={`Mínimo de ${minPasswordLength} caracteres`}
          value={values.password}
          onChange={handleChange}
          required
        />
        <Textfield
          label="Telefone (opcional)"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+55 11 99999-0000"
          value={values.phone}
          onChange={handleChange}
        />

        {error && <Alert>{error}</Alert>}

        <Button type="submit" fullWidth size="lg" disabled={submitting}>
          {submitting ? 'Criando...' : 'Criar conta'}
        </Button>
      </form>
    </FormCard>
  );
}
