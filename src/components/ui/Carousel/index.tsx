'use client';

import { Children } from 'react';
import { cn } from '@/common/utils';
import { useCarouselHook } from './hooks/useCarouselHook';

interface CarouselProps {
  /** Título que nomeia o carrossel, acima dos slides. */
  heading: React.ReactNode;
  /** `id` do título, para o trilho ser anunciado com o nome dele. */
  labelledBy: string;
  /** Um filho por slide. */
  children: React.ReactNode;
}

/**
 * Faixa de slides que rola na horizontal, com encaixe (`scroll-snap`) e troca automática.
 *
 * A troca para enquanto a pessoa está no carrossel. Sem setas nem barras: as bolinhas
 * mostram o slide atual e levam a qualquer um, e o slide seguinte aparece cortado na
 * borda, que é o sinal de que há mais para o lado. Arrastar e o trackpad também rolam.
 *
 * Os slides chegam renderizados do servidor como `children`; o cliente só cuida da navegação.
 */
export function Carousel({ heading, labelledBy, children }: CarouselProps) {
  const { trackRef, current, goTo, holdHandlers } = useCarouselHook();
  const slides = Children.toArray(children);
  const multiple = slides.length > 1;

  return (
    <div role="region" aria-roledescription="carrossel" aria-labelledby={labelledBy} {...holdHandlers}>
      <div className="mb-4">{heading}</div>

      <div ref={trackRef} className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto lg:gap-6">
        {slides.map((slide, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${slides.length}`}
            className="w-11/12 shrink-0 snap-start"
          >
            {slide}
          </div>
        ))}
      </div>

      {multiple && (
        <div className="mt-2 flex items-center justify-center">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Ir para o slide ${index + 1}`}
              aria-current={index === current ? 'true' : undefined}
              onClick={() => goTo(index)}
              className="group grid h-11 place-items-center px-1.5"
            >
              <span
                className={cn(
                  'block h-2 rounded-full transition-all duration-base',
                  index === current ? 'w-6 bg-brand-500' : 'w-2 bg-line group-hover:bg-muted',
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
