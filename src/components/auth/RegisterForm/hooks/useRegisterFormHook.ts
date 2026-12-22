'use client';

import { useCallback, useRef, useState } from 'react';
import { PASSWORD_RULES } from '@/common/constants';
import { focusFormField } from '@/common/utils';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks';
import { authService } from '@/services';
import {
  firstInvalidField,
  isEmailTaken,
  registerErrorMessage,
  serverFieldErrors,
  validateRegister,
  type RegisterFieldErrors,
  type RegisterValues,
} from '../helpers/registerValidation';

/**
 * Regras e submit do formulário de cadastro. O destino depois de criar a conta vem em
 * `onSuccess`, como no login. `initialEmail` chega quando a pessoa veio do login com
 * o e-mail já digitado.
 *
 * Sem telefone: não é usado antes de anunciar, e cada campo a mais no cadastro é gente
 * que desiste no meio. A API continua aceitando, para quando for pedido depois.
 */
export function useRegisterFormHook(onSuccess: () => void, initialEmail = '') {
  const { setSession } = useAuth();
  const { values, handleChange: setFieldValue } = useForm<RegisterValues>({ name: '', email: initialEmail, password: '' });
  const formRef = useRef<HTMLFormElement>(null);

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
      const invalid = firstInvalidField(errors);
      if (invalid) {
        focusFormField(formRef.current, invalid);
        return;
      }

      setSubmitting(true);
      try {
        // Quem acabou de criar a conta não escolheu "manter conectado": vale o padrão, desmarcado.
        setSession(
          await authService.register({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
          }),
          false,
        );
        onSuccess();
      } catch (err) {
        const fromServer = serverFieldErrors(err);
        setFieldErrors(fromServer);
        setEmailTaken(isEmailTaken(err));
        setError(registerErrorMessage(err));
        focusFormField(formRef.current, firstInvalidField(fromServer) ?? (isEmailTaken(err) ? 'email' : 'password'));
      } finally {
        setSubmitting(false);
      }
    },
    [values, setSession, onSuccess],
  );

  return {
    formRef,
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
