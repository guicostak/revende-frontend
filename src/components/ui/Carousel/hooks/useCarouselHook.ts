'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Estado das setas de um trilho com `scroll-snap`: se dá para ir para trás ou para a
 * frente, e o passo de um slide em cada direção. A rolagem é a nativa — dedo, trackpad
 * e teclado funcionam sem nada disto; as setas são atalho para quem usa mouse.
 */
export function useCarouselHook() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    // 1px de folga: o arredondamento do zoom deixa a última posição a fração do fim.
    setCanPrev(track.scrollLeft > 1);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener('scroll', update, { passive: true });
    // Sem `ResizeObserver` (jsdom, navegador antigo) as setas só não se reavaliam ao redimensionar.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(track);
    return () => {
      track.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [update]);

  /** Leva o próximo (ou o anterior) slide para o início do trilho. */
  const go = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    // Distância de cada slide até a borda esquerda do trilho, medida na tela: `offsetLeft`
    // conta a partir do ancestral posicionado mais próximo, que não é o trilho.
    const trackLeft = track.getBoundingClientRect().left;
    const offsets = Array.from(track.children).map((slide) => slide.getBoundingClientRect().left - trackLeft);
    const offset =
      direction === 1 ? offsets.find((left) => left > 1) : offsets.findLast((left) => left < -1);
    if (offset === undefined) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: track.scrollLeft + offset, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, []);

  return { trackRef, canPrev, canNext, prev: () => go(-1), next: () => go(1) };
}
