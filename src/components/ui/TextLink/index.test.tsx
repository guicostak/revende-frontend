import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextLink } from './index';

describe('TextLink', () => {
  it('usa a marca com contraste de texto por padrão', () => {
    render(<TextLink href="/cadastro">Criar conta</TextLink>);
    const link = screen.getByRole('link', { name: 'Criar conta' });
    expect(link).toHaveAttribute('href', '/cadastro');
    expect(link).toHaveClass('text-brand-700');
  });

  it('herda a cor do texto ao redor no tom `muted`', () => {
    render(
      <TextLink href="/" tone="muted">
        Início
      </TextLink>,
    );
    expect(screen.getByRole('link', { name: 'Início' })).not.toHaveClass('text-brand-700');
  });
});
