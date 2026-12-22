import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ForgotPasswordButton, GoogleSignInButton } from './index';

describe('botões de autenticação ainda sem fluxo', () => {
  it.each([
    ['Google', GoogleSignInButton, /continuar com google/i],
    ['recuperação de senha', ForgotPasswordButton, /esqueceu a senha/i],
  ])('%s aparece desabilitado e avisa que é em breve', (_, Component, name) => {
    render(<Component />);
    const button = screen.getByRole('button', { name });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Em breve');
    expect(button).toHaveAttribute('type', 'button');
  });
});
