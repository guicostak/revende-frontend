import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormCard } from './index';

describe('FormCard', () => {
  it('dá à tela um único h1, com descrição e rodapé', () => {
    render(
      <FormCard title="Entrar" description="Bem-vindo de volta." footer="Não tem conta?">
        <form aria-label="login" />
      </FormCard>,
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Entrar');
    expect(screen.getByText('Bem-vindo de volta.')).toBeInTheDocument();
    expect(screen.getByText('Não tem conta?')).toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'login' })).toBeInTheDocument();
  });

  it('não renderiza descrição nem rodapé vazios', () => {
    const { container } = render(<FormCard title="Entrar">conteúdo</FormCard>);
    expect(container.querySelectorAll('p')).toHaveLength(0);
  });

  it('mostra o apoio ao lado e a versão curta só no celular', () => {
    render(
      <FormCard title="Entrar" aside={<p>painel</p>} notice={<p>linha curta</p>}>
        conteúdo
      </FormCard>,
    );
    expect(screen.getByText('painel').closest('aside')).toHaveClass('hidden', 'md:block');
    expect(screen.getByText('linha curta').parentElement).toHaveClass('md:hidden');
  });
});
