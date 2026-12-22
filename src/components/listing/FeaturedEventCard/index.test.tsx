import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeListing } from '@/test/factories';
import { FeaturedEventCard } from '.';

describe('FeaturedEventCard', () => {
  it('mostra o menor preço com quem vende e quantos anúncios o evento tem', () => {
    render(<FeaturedEventCard listing={makeListing({ price: 180, eventOfferCount: 3 })} />);

    expect(screen.getByRole('heading', { name: 'Festival de Verão' })).toBeInTheDocument();
    expect(screen.getByText('A partir de')).toBeInTheDocument();
    expect(screen.getByText('R$ 180,00')).toBeInTheDocument();
    expect(screen.getByText('Marina Alves')).toBeInTheDocument();
    expect(screen.getByText('Ver os 3 anúncios')).toBeInTheDocument();
  });

  it('tem um link só, que diz para qual evento vai', () => {
    render(<FeaturedEventCard listing={makeListing({ eventOfferCount: 1 })} />);

    const link = screen.getByRole('link');
    expect(link).toHaveAccessibleName('Ver o anúncio de Festival de Verão');
    expect(link).toHaveAttribute('href', '/evento/1');
  });

  it('diz "Último ingresso" só quando é o último do evento, não só desta oferta', () => {
    const { rerender } = render(
      <FeaturedEventCard listing={makeListing({ quantity: 1, eventOfferCount: 1 })} />,
    );
    expect(screen.getByText('Último ingresso')).toBeInTheDocument();

    rerender(<FeaturedEventCard listing={makeListing({ quantity: 1, eventOfferCount: 3 })} />);
    expect(screen.queryByText('Último ingresso')).not.toBeInTheDocument();
  });
});
