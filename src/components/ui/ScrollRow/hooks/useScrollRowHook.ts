'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Quanto da largura visível cada clique na seta avança: sobra um item à vista, para não perder o fio. */
const PASSO = 0.8;

/**
 * Estado de uma fileira que rola para o lado: se dá para voltar ou avançar, e o clique
 * nas setas. A rolagem em si é a nativa — dedo, trackpad e teclado funcionam sem isto.
 */
export function useScrollRowHook() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    // 1px de folga: o zoom do navegador deixa a última posição a uma fração do fim.
    setCanScrollBack(track.scrollLeft > 1);
    setCanScrollForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener('scroll', update, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(track);
    return () => {
      track.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [update]);

  const scroll = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * track.clientWidth * PASSO, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, []);

  return { trackRef, canScrollBack, canScrollForward, scroll };
}
