import type { MetadataRoute } from 'next';
import { ROUTES } from '@/common/constants';
import { absoluteUrl } from '@/common/utils';
import { eventService } from '@/services';
import type { EventDto } from '@/types';

/** Sitemap gerado a cada request — o catálogo de eventos muda o tempo todo. */
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 60;
/** Teto de páginas por sitemap: 1.200 eventos. Passando disso, vira índice de sitemaps. */
const MAX_PAGES = 20;

async function upcomingEvents(): Promise<EventDto[]> {
  const events: EventDto[] = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await eventService.list({ page, size: PAGE_SIZE });
    events.push(...result.content);
    if (page + 1 >= result.totalPages) break;
  }
  return events;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl(ROUTES.home), changeFrequency: 'hourly', priority: 1 },
    { url: absoluteUrl(ROUTES.login), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl(ROUTES.register), changeFrequency: 'yearly', priority: 0.3 },
  ];

  try {
    const events = await upcomingEvents();
    return [
      ...staticRoutes,
      ...events.map((event) => ({
        url: absoluteUrl(ROUTES.event(event.id)),
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.8,
      })),
    ];
  } catch {
    // API fora do ar não pode derrubar o sitemap — devolve o que é estático.
    return staticRoutes;
  }
}
