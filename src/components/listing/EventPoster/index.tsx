import Image from 'next/image';
import { cn, posterDate } from '@/common/utils';
import type { EventDto } from '@/types';
import { posterTone, type PosterTone } from './helpers/posterTone';

interface EventPosterProps {
  event: Pick<EventDto, 'id' | 'name' | 'date' | 'venue' | 'city' | 'category' | 'imageUrl'>;
  /** `sizes` do `next/image`, conforme a largura que o pôster ocupa na tela. */
  sizes: string;
  /** Imagem acima da dobra (topo da página do evento). */
  priority?: boolean;
  /** Proporção e cantos ficam com quem usa — card e cabeçalho pedem coisas diferentes. */
  className?: string;
  /** Selos sobre a imagem (proximidade, último ingresso). */
  children?: React.ReactNode;
}

// Fundo escuro da escala da marca e um acento mais claro: texto branco sempre passa de 4.5:1.
const TONE_CLASSES: Record<PosterTone, { surface: string; rule: string; accent: string }> = {
  wine: { surface: 'bg-brand-900', rule: 'border-brand-500', accent: 'text-brand-400' },
  ink: { surface: 'bg-ink', rule: 'border-brand-300', accent: 'text-brand-300' },
  plum: { surface: 'bg-brand-800', rule: 'border-brand-100', accent: 'text-brand-200' },
};

/**
 * Arte do evento. Sem imagem — o caso comum, porque quem anuncia não sobe foto —
 * vira um cartaz tipográfico: data grande, nome e local, com a cor variando por
 * categoria. A grade alterna foto e cartaz sem parecer que falta alguma coisa.
 */
export function EventPoster({ event, sizes, priority, className, children }: EventPosterProps) {
  const { day, month } = posterDate(event.date);
  const tone = TONE_CLASSES[posterTone(event.category, event.id)];

  return (
    <div className={cn('relative overflow-hidden', event.imageUrl ? 'bg-ink' : tone.surface, className)}>
      {event.imageUrl ? (
        <Image
          src={event.imageUrl}
          alt={event.name}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-base motion-safe:group-hover:scale-103"
        />
      ) : (
        // Decorativo: data, nome e local já estão em texto ao lado. Leitor de tela não lê duas vezes.
        <div
          aria-hidden="true"
          className={cn('flex h-full flex-col justify-end border-l-4 p-4 text-on-brand md:p-6', tone.rule)}
        >
          {/* Dois anéis no canto: o "palco" do cartaz, sem foto de banco. */}
          <span className={cn('absolute -right-8 -top-8 size-32 rounded-full border-2 border-current opacity-40', tone.accent)} />
          <span className={cn('absolute -right-2 -top-2 size-16 rounded-full border-2 border-current opacity-40', tone.accent)} />

          <p className="font-heading text-display uppercase">
            {day} {month}
          </p>
          <p className="mt-1 line-clamp-1 font-heading font-bold">{event.name}</p>
          <p className="line-clamp-1 text-sm opacity-80">
            {event.venue} · {event.city}
          </p>
        </div>
      )}
      {children}
    </div>
  );
}
