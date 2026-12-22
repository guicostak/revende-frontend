import { describe, expect, it } from 'vitest';
import { makeEvent, makeListing } from '@/test/factories';
import { featuredEvents } from './featuredEvents';

function offer(id: number, offers: number, date: string) {
  return makeListing({ id, eventOfferCount: offers, event: makeEvent({ id, date }) });
}

describe('featuredEvents', () => {
  it('põe primeiro o evento com mais ofertas e desempata pela data', () => {
    const listings = [
      offer(1, 1, '2027-01-10T20:00:00Z'),
      offer(2, 3, '2027-02-01T20:00:00Z'),
      offer(3, 1, '2027-01-02T20:00:00Z'),
      offer(4, 2, '2027-03-01T20:00:00Z'),
    ];

    expect(featuredEvents(listings).map((l) => l.id)).toEqual([2, 4, 3, 1]);
  });

  it('corta no limite', () => {
    const listings = [1, 2, 3, 4, 5, 6].map((id) => offer(id, 1, `2027-01-0${id}T20:00:00Z`));

    expect(featuredEvents(listings, 3).map((l) => l.id)).toEqual([1, 2, 3]);
  });

  it('com poucos eventos não destaca nada — a grade já mostra todos', () => {
    expect(featuredEvents([offer(1, 2, '2027-01-01T20:00:00Z')])).toEqual([]);
  });
});
