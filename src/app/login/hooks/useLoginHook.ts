'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/common/constants';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks';
import { authService } from '@/services';
import {
  loginErrorMessage,
  validateLogin,
  type LoginFieldErrors,
  type LoginValues,
} from '../helpers/loginValidation';

const INITIAL_VALUES: LoginValues = { email: '', password: '' };

/** Regras e submit do formulário de login. */
export function useLoginHook() {
  const router = useRouter();
  const { setSession } = useAuth();
  const { values, handleChange: setFieldValue } = useForm(INITIAL_VALUES);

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

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setError(null);

      const errors = validateLogin(values);
      setFieldErrors(errors);
      if (Object.keys(errors).length > 0) return;

      setSubmitting(true);
      try {
        setSession(await authService.login({ email: values.email.trim(), password: values.password }));
        router.push(ROUTES.home);
      } catch (err) {
        setError(loginErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
    },
    [values, setSession, router],
  );

  return { values, handleChange, handleSubmit, fieldErrors, error, submitting };
}
