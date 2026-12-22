import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PasswordTextfield, Textfield } from './index';

describe('Textfield', () => {
  it('liga o erro ao campo, para o leitor de tela ler os dois juntos', () => {
    render(<Textfield label="E-mail" error="Digite o seu e-mail para entrar." />);
    const input = screen.getByLabelText('E-mail');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Digite o seu e-mail para entrar.');
  });
});

describe('PasswordTextfield', () => {
  it('começa oculta e alterna pelo botão, que troca o próprio nome', async () => {
    render(<PasswordTextfield label="Senha" />);
    const input = screen.getByLabelText('Senha');
    expect(input).toHaveAttribute('type', 'password');

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(input).toHaveAttribute('type', 'text');

    await userEvent.click(screen.getByRole('button', { name: 'Ocultar senha' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('o botão não submete o formulário', () => {
    render(<PasswordTextfield label="Senha" />);
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toHaveAttribute('type', 'button');
  });
});
