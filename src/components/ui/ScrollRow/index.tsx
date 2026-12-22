'use client';

import { Children, useId } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useScrollRowHook } from './hooks/useScrollRowHook';

interface ScrollRowProps {
  /** Título da fileira. As setas ficam à direita dele. */
  heading: React.ReactNode;
  /** `id` do título, para a lista ser anunciada com o nome dele. */
  labelledBy: string;
  /** Um filho por item. */
  children: React.ReactNode;
}

/**
 * Fileira de itens que rola para o lado, com encaixe, e setas no desktop.
 *
 * No celular não há seta: o item cortado na borda é o sinal de que tem mais, e o dedo
 * rola. No desktop as setas existem porque mouse sem trackpad não rola para o lado; a
 * que não leva a lugar nenhum fica desabilitada.
 *
 * Diferente do `Carousel`: aqui se vê vários itens de uma vez e nada troca sozinho.
 */
export function ScrollRow({ heading, labelledBy, children }: ScrollRowProps) {
  const { trackRef, canScrollBack, canScrollForward, scroll } = useScrollRowHook();
  const trackId = useId();

  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-4">
        {heading}
        <div className="hidden shrink-0 gap-2 md:flex">
          <Button
            variant="neutral"
            iconOnly
            pill
            aria-label="Ver anteriores"
            aria-controls={trackId}
            disabled={!canScrollBack}
            onClick={() => scroll(-1)}
          >
            <Icon name="chevron-left" />
          </Button>
          <Button
            variant="neutral"
            iconOnly
            pill
            aria-label="Ver próximos"
            aria-controls={trackId}
            disabled={!canScrollForward}
            onClick={() => scroll(1)}
          >
            <Icon name="chevron-right" />
          </Button>
        </div>
      </div>

      {/* Encosta nas bordas da tela no celular (-mx-4): a fileira continua além da margem.
          O py-2 é folga para a sombra e o anel de foco, que o overflow cortaria. */}
      <ul
        ref={trackRef}
        id={trackId}
        aria-labelledby={labelledBy}
        className="scrollbar-none -mx-4 -my-2 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 py-2 md:mx-0 md:scroll-px-0 md:px-0 lg:gap-6"
      >
        {Children.map(children, (child) => (
          <li className="w-40 shrink-0 snap-start md:w-56 lg:w-64">{child}</li>
        ))}
      </ul>
    </div>
  );
}
