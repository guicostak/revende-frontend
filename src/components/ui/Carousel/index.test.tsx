import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Carousel } from '.';

describe('Carousel', () => {
  it('anuncia o trilho pelo título e numera cada slide', () => {
    render(
      <Carousel heading={<h2 id="destaques">Destaques</h2>} labelledBy="destaques">
        <a href="/a">Primeiro</a>
        <a href="/b">Segundo</a>
      </Carousel>,
    );

    expect(screen.getByRole('region', { name: 'Destaques' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: '1 de 2' })).toHaveTextContent('Primeiro');
    expect(screen.getByRole('group', { name: '2 de 2' })).toHaveTextContent('Segundo');
  });

  it('começa sem ter para onde voltar', () => {
    render(
      <Carousel heading={<h2 id="d">Destaques</h2>} labelledBy="d">
        <span>Único</span>
      </Carousel>,
    );

    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
  });
});
