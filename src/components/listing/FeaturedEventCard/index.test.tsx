import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeListing } from '@/test/factories';
import { FeaturedEventCard } from '.';

describe('FeaturedEventCard', () => {
  it('mostra o menor preço com quem vende e quantas ofertas o evento tem', () => {
    render(<FeaturedEventCard listing={makeListing({ price: 180, eventOfferCount: 3 })} />);

    expect(screen.getByRole('heading', { name: 'Festival de Verão' })).toBeInTheDocument();
    expect(screen.getByText('A partir de')).toBeInTheDocument();
    expect(screen.getByText('R$ 180,00')).toBeInTheDocument();
    expect(screen.getByText('Marina Alves')).toBeInTheDocument();
    expect(screen.getByText('Ver as 3 ofertas')).toBeInTheDocument();
  });

  it('leva à página do evento', () => {
    render(<FeaturedEventCard listing={makeListing({ eventOfferCount: 1 })} />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/evento/1');
    expect(screen.getByText('Ver a oferta')).toBeInTheDocument();
  });
});
