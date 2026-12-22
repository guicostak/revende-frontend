import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeListing } from '@/test/factories';
import { ListingCard } from '.';

describe('ListingCard', () => {
  it('avisa quantos outros anúncios o evento tem', () => {
    render(<ListingCard listing={makeListing({ eventOfferCount: 3 })} />);

    expect(screen.getByText('Mais 2 anúncios deste evento')).toBeInTheDocument();
  });

  it('usa o singular para uma oferta a mais', () => {
    render(<ListingCard listing={makeListing({ eventOfferCount: 2 })} />);

    expect(screen.getByText('Mais 1 anúncio deste evento')).toBeInTheDocument();
  });

  it('não fala de outros anúncios quando é a única, ou fora da vitrine', () => {
    const { rerender } = render(<ListingCard listing={makeListing({ eventOfferCount: 1 })} />);
    expect(screen.queryByText(/deste evento/)).not.toBeInTheDocument();

    rerender(<ListingCard listing={makeListing()} />);
    expect(screen.queryByText(/deste evento/)).not.toBeInTheDocument();
  });
});
