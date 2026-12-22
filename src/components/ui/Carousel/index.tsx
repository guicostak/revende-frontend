'use client';

import { Children } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useCarouselHook } from './hooks/useCarouselHook';

interface CarouselProps {
  /** Título que nomeia o carrossel — fica à esquerda das setas. */
  heading: React.ReactNode;
  /** `id` do título, para o trilho ser anunciado com o nome dele. */
  labelledBy: string;
  /** Um filho por slide. */
  children: React.ReactNode;
}

/**
 * Faixa de slides que rola na horizontal, com encaixe (`scroll-snap`).
 *
 * Sem troca automática: slide que anda sozinho tira o controle de quem está lendo
 * (WCAG 2.2.2) e esconde o que a pessoa ia clicar. O slide seguinte aparece cortado
 * na borda, que é o sinal de que há mais para o lado.
 *
 * Os slides chegam renderizados do servidor como `children`; o cliente só cuida das setas.
 */
export function Carousel({ heading, labelledBy, children }: CarouselProps) {
  const { trackRef, canPrev, canNext, prev, next } = useCarouselHook();
  const slides = Children.toArray(children);

  return (
    <div role="region" aria-roledescription="carrossel" aria-labelledby={labelledBy}>
      <div className="mb-4 flex items-end justify-between gap-4">
        {heading}
        {/* Setas só a partir do tablet: no celular, arrastar é o gesto que todo mundo conhece. */}
        <div className="hidden shrink-0 gap-2 md:flex">
          <Button variant="neutral" size="adaptive" iconOnly aria-label="Anterior" onClick={prev} disabled={!canPrev}>
            <Icon name="arrow-right" className="rotate-180" />
          </Button>
          <Button variant="neutral" size="adaptive" iconOnly aria-label="Próximo" onClick={next} disabled={!canNext}>
            <Icon name="arrow-right" />
          </Button>
        </div>
      </div>

      <div ref={trackRef} className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto lg:gap-6">
        {slides.map((slide, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${slides.length}`}
            className="w-11/12 shrink-0 snap-start md:w-4/5"
          >
            {slide}
          </div>
        ))}
      </div>
    </div>
  );
}
