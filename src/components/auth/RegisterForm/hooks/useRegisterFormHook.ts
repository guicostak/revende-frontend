'use client';

import { useCallback, useState } from 'react';
import { PASSWORD_RULES } from '@/common/constants';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks';
import { authService } from '@/services';
import {
  isEmailTaken,
  registerErrorMessage,
  validateRegister,
  type RegisterFieldErrors,
  type RegisterValues,
} from '../helpers/registerValidation';

// Sem telefone: não é usado antes de anunciar, e cada campo a mais no cadastro é
// gente que desiste no meio. A API continua aceitando, para quando for pedido depois.
const INITIAL_VALUES: RegisterValues = { name: '', email: '', password: '' };

/**
 * Regras e submit do formulário de cadastro. O destino depois de criar a conta vem em
 * `onSuccess`, como no login.
 */
export function useRegisterFormHook(onSuccess: () => void) {
  const { setSession } = useAuth();
  const { values, handleChange: setFieldValue } = useForm(INITIAL_VALUES);

  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [emailTaken, setEmailTaken] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Corrigir o campo apaga o erro dele na hora, como no login.
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setFieldValue(event);
      const field = event.target.name as keyof RegisterValues;
      setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    },
    [setFieldValue],
  );

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setError(null);
      setEmailTaken(false);

      const errors = validateRegister(values);
      setFieldErrors(errors);
      if (Object.keys(errors).length > 0) return;

      setSubmitting(true);
      try {
        setSession(
          await authService.register({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
          }),
        );
        onSuccess();
      } catch (err) {
        setEmailTaken(isEmailTaken(err));
        setError(registerErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
    },
    [values, setSession, onSuccess],
  );

  return {
    values,
    handleChange,
    handleSubmit,
    fieldErrors,
    error,
    emailTaken,
    submitting,
    minPasswordLength: PASSWORD_RULES.minLength,
  };
}
