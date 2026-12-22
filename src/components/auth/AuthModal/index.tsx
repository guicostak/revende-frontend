'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui';
import { LoginForm } from '../LoginForm';
import { RegisterForm } from '../RegisterForm';

export type AuthView = 'login' | 'register';

const TITLES: Record<AuthView, string> = { login: 'Entrar', register: 'Criar conta' };

interface AuthModalProps {
  /** `null` fecha o modal. */
  view: AuthView | null;
  onViewChange: (view: AuthView) => void;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * Entrar e criar conta num modal, por cima da página (como na Sympla): a pessoa não
 * perde o evento que estava vendo. Trocar entre os dois troca o conteúdo do mesmo
 * modal, sem fechar e abrir outro. Ver `docs/design/heuristicas-ux.md`.
 *
 * Sem o aviso de segurança: aqui a pessoa só entra ou cria conta, e "compre e revenda
 * com segurança" fala de uma transação que ainda não está acontecendo.
 */
export function AuthModal({ view, onViewChange, onClose, onSuccess }: AuthModalProps) {
  // E-mail já digitado numa das telas: a outra abre com ele preenchido.
  const [knownEmail, setKnownEmail] = useState('');

  function handleClose() {
    setKnownEmail('');
    onClose();
  }

  function handleSuccess() {
    setKnownEmail('');
    onSuccess();
  }

  return (
    <Modal open={view !== null} onClose={handleClose} title={view ? TITLES[view] : ''}>
      {view === 'login' && (
        <LoginForm
          onSuccess={handleSuccess}
          initialEmail={knownEmail}
          onSwitchToRegister={(email) => {
            setKnownEmail(email ?? '');
            onViewChange('register');
          }}
        />
      )}
      {view === 'register' && (
        <RegisterForm
          onSuccess={handleSuccess}
          initialEmail={knownEmail}
          onSwitchToLogin={(email) => {
            setKnownEmail(email ?? '');
            onViewChange('login');
          }}
        />
      )}
    </Modal>
  );
}
