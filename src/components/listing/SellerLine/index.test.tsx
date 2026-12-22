import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SellerLine } from './index';

describe('SellerLine', () => {
  it('mostra o nome do vendedor com destaque sobre o rótulo', () => {
    render(<SellerLine name="Marina Alves" />);

    const nome = screen.getByText('Marina Alves');
    expect(nome).toHaveClass('font-semibold');
    // O rótulo é apoio; o nome é o dado que se avalia.
    expect(screen.getByText(/Vendido por/)).toBeInTheDocument();
  });

  it('usa a mesma copy em qualquer contexto', () => {
    // Card e linha divergiam ("por X" vs "Vendido por X") antes deste componente.
    render(<SellerLine name="João" />);
    expect(screen.getByText(/Vendido por/).parentElement).toHaveTextContent(/^Vendido por João$/);
  });

  it('com foto, mostra o rosto de quem vende ao lado do nome', () => {
    const { container } = render(
      <SellerLine name="Lucas Martins" pictureUrl="https://images.unsplash.com/photo-1?w=160" />,
    );

    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('sem foto, mostra a inicial — fora do que o leitor de tela lê', () => {
    const { container } = render(<SellerLine name="Bruno Teixeira" pictureUrl={null} />);

    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('B');
    expect(container.querySelector('img')).toBeNull();
  });
});
