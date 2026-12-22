'use client';

import { useCallback, useRef, useState } from 'react';
import { focusFormField } from '@/common/utils';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks';
import { authService } from '@/services';
import { loginErrorMessage, validateLogin, type LoginFieldErrors, type LoginValues } from '../helpers/loginValidation';

/**
 * Regras e submit do formulário de login. O que acontece depois de entrar (fechar o
 * modal, ir para outra página) é de quem usa o formulário: vem em `onSuccess`.
 * `initialEmail` chega quando a pessoa veio do cadastro com o e-mail já digitado.
 */
export function useLoginFormHook(onSuccess: () => void, initialEmail = '') {
  const { setSession } = useAuth();
  const { values, handleChange: setFieldValue } = useForm<LoginValues>({ email: initialEmail, password: '' });
  const formRef = useRef<HTMLFormElement>(null);

  // "Manter conectado" começa desmarcado: em computador emprestado, ficar logado por
  // 30 dias é o risco; quem quer marca. Decisão de 2026-12-22.
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Corrigir o campo apaga o erro dele na hora: mensagem velha sobre um valor
  // novo faz a pessoa achar que ainda está errado.
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setFieldValue(event);
      const field = event.target.name as keyof LoginValues;
      setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    },
    [setFieldValue],
  );

  const handleRememberMeChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => setRememberMe(event.target.checked),
    [],
  );

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setError(null);

      const errors = validateLogin(values);
      setFieldErrors(errors);
      const invalid = errors.email ? 'email' : errors.password ? 'password' : undefined;
      if (invalid) {
        focusFormField(formRef.current, invalid);
        return;
      }

      setSubmitting(true);
      try {
        setSession(
          await authService.login({ email: values.email.trim(), password: values.password, rememberMe }),
          rememberMe,
        );
        onSuccess();
      } catch (err) {
        setError(loginErrorMessage(err));
        // Quase sempre o que se corrige é a senha: o foco volta para ela.
        focusFormField(formRef.current, 'password');
      } finally {
        setSubmitting(false);
      }
    },
    [values, rememberMe, setSession, onSuccess],
  );

  return {
    formRef,
    values,
    rememberMe,
    handleChange,
    handleRememberMeChange,
    handleSubmit,
    fieldErrors,
    error,
    submitting,
  };
}
