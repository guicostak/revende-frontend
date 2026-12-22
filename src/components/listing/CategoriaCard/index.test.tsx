import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CategoriaCard } from '.';

describe('CategoriaCard', () => {
  it('é um link com o nome e a frase da categoria; a foto não entra no nome', () => {
    render(<CategoriaCard categoria={{ slug: 'shows', nome: 'Shows' }} href="/?categoria=shows" />);

    const link = screen.getByRole('link', { name: /^Shows/ });
    expect(link).toHaveAttribute('href', '/?categoria=shows');
    expect(link).toHaveTextContent('Turnês nacionais e internacionais.');
  });

  it('categoria sem foto continua clicável, sobre o fundo da marca', () => {
    render(<CategoriaCard categoria={{ slug: 'nova', nome: 'Nova' }} href="/?categoria=nova" />);

    expect(screen.getByRole('link', { name: 'Nova' })).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
