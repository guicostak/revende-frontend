import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LocalEData } from '.';

describe('LocalEData', () => {
  it('mostra a cidade e a data do evento, com o instante na tag time', () => {
    render(<LocalEData date="2027-05-02T00:00:00Z" city="São Paulo" />);

    expect(screen.getByText('São Paulo')).toBeInTheDocument();
    expect(screen.getByText('Sáb, 1 mai 2027 · 21h')).toHaveAttribute('datetime', '2027-05-02T00:00:00Z');
  });

  it('junta o local à cidade quando ele é informado', () => {
    render(<LocalEData date="2027-05-02T00:00:00Z" city="Curitiba" venue="Teatro Guaíra" />);

    expect(screen.getByText('Teatro Guaíra · Curitiba')).toBeInTheDocument();
  });
});
