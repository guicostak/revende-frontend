'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Tempo de cada slide na troca automática. */
export const AUTOPLAY_INTERVAL_MS = 6000;

/**
 * Estado de um trilho com `scroll-snap`: slide atual e a troca automática.
 *
 * A rolagem é a nativa — dedo, trackpad e teclado funcionam sem nada disto. A troca
 * automática para enquanto a pessoa está no carrossel (mouse em cima, foco dentro, toque
 * recente) e não existe para quem pediu menos movimento no sistema. Sem botão de pausa,
 * por decisão do produto: essas três paradas são o que sobra da WCAG 2.2.2.
 */
export function useCarouselHook() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  // Mouse em cima ou foco dentro: segura a troca enquanto a pessoa está no carrossel.
  const holdRef = useRef(false);
  const lastInteractionRef = useRef(0);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    // 1px de folga: o arredondamento do zoom deixa a última posição a fração do fim.
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    // Slide atual: o mais perto da borda esquerda. No fim do trilho o último pode não
    // encostar nela — e ainda assim é o que está à vista.
    const trackLeft = track.getBoundingClientRect().left;
    const distances = Array.from(track.children).map((slide) =>
      Math.abs(slide.getBoundingClientRect().left - trackLeft),
    );
    const nearest = distances.indexOf(Math.min(...distances));
    setCurrent(atEnd && track.scrollLeft > 1 ? distances.length - 1 : Math.max(nearest, 0));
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

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  /** Leva o slide `index` para o início do trilho. */
  const goTo = useCallback((index: number, smooth = true) => {
    const track = trackRef.current;
    const slide = track?.children[index];
    if (!track || !slide) return;
    // Medido na tela: `offsetLeft` conta a partir do ancestral posicionado, que não é o trilho.
    const offset = slide.getBoundingClientRect().left - track.getBoundingClientRect().left;
    const instant = !smooth || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: track.scrollLeft + offset, behavior: instant ? 'auto' : 'smooth' });
  }, []);

  /** Gesto da pessoa: navega e adia a próxima troca automática. */
  const interact = useCallback(
    (index: number) => {
      lastInteractionRef.current = Date.now();
      goTo(index);
    },
    [goTo],
  );

  const autoplay = !reduceMotion;

  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setInterval(() => {
      const track = trackRef.current;
      if (!track || holdRef.current || document.hidden) return;
      if (Date.now() - lastInteractionRef.current < AUTOPLAY_INTERVAL_MS) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
      // No fim, volta ao primeiro: o carrossel gira em vez de parar no último.
      if (atEnd) {
        goTo(0);
        return;
      }
      const trackLeft = track.getBoundingClientRect().left;
      const nextIndex = Array.from(track.children).findIndex(
        (slide) => slide.getBoundingClientRect().left - trackLeft > 1,
      );
      if (nextIndex >= 0) goTo(nextIndex);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoplay, goTo]);

  /** Eventos do contêiner que seguram a troca automática enquanto a pessoa está nele. */
  const holdHandlers = {
    onPointerEnter: () => {
      holdRef.current = true;
    },
    onPointerLeave: () => {
      holdRef.current = false;
    },
    onPointerDown: () => {
      lastInteractionRef.current = Date.now();
    },
    onFocus: () => {
      holdRef.current = true;
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) holdRef.current = false;
    },
  };

  return {
    trackRef,
    current,
    goTo: interact,
    holdHandlers,
  };
}
