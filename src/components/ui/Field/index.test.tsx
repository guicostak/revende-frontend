import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Autocompletefield, PasswordTextfield, Textfield } from './index';

describe('Textfield', () => {
  it('liga o erro ao campo, para o leitor de tela ler os dois juntos', () => {
    render(<Textfield label="E-mail" error="Digite o seu e-mail para entrar." />);
    const input = screen.getByLabelText('E-mail');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Digite o seu e-mail para entrar.');
  });

  // A classe é o contrato: com duas cores de borda, vence a ordem do CSS, não o estado.
  it('com erro, a borda é só a de erro', () => {
    render(<Textfield label="E-mail" error="Digite o seu e-mail para entrar." />);
    const input = screen.getByLabelText('E-mail');
    expect(input).toHaveClass('border-danger');
    expect(input).not.toHaveClass('border-line');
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

const FRUITS = [
  { key: '1', label: 'Banana', detail: 'BA' },
  { key: '2', label: 'Bacuri', detail: 'PA' },
];

function FruitField({ onSubmit = vi.fn() }: { onSubmit?: () => void }) {
  const [value, setValue] = useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <Autocompletefield
        label="Fruta"
        value={value}
        onValueChange={setValue}
        options={value ? FRUITS : []}
        onOptionSelect={(option) => setValue(option.label)}
      />
    </form>
  );
}

describe('Autocompletefield', () => {
  it('mostra as sugestões só quando há opção, e esconde com Esc', async () => {
    render(<FruitField />);
    const input = screen.getByRole('combobox', { name: 'Fruta' });
    expect(input).toHaveAttribute('aria-expanded', 'false');

    await userEvent.type(input, 'ba');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(2);

    await userEvent.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('escolhe pelo teclado sem enviar o formulário', async () => {
    const onSubmit = vi.fn();
    render(<FruitField onSubmit={onSubmit} />);
    const input = screen.getByRole('combobox', { name: 'Fruta' });

    await userEvent.type(input, 'ba');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: /Bacuri/ }).id);

    await userEvent.keyboard('{Enter}');
    expect(input).toHaveValue('Bacuri');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('escolhe pelo clique', async () => {
    render(<FruitField />);
    const input = screen.getByRole('combobox', { name: 'Fruta' });

    await userEvent.type(input, 'ba');
    await userEvent.click(screen.getByRole('option', { name: /Banana/ }));
    expect(input).toHaveValue('Banana');
  });
});
